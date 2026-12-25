import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeHeader(h) {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function pickField(rowObj, candidates) {
  for (const key of candidates) {
    if (rowObj[key] !== undefined && String(rowObj[key]).trim() !== '') {
      return String(rowObj[key]).trim();
    }
  }
  return '';
}

function parseRemittanceCsv(csvText) {
  const lines = String(csvText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    if (vals.length === 0) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = vals[idx] ?? '';
    });

    const waybill = pickField(obj, ['waybill', 'waybill_no', 'waybill_number', 'awb', 'awb_no', 'awb_number', 'wbn', 'cn']);
    const orderId = pickField(obj, ['order_id', 'orderid', 'order', 'order_number', 'ref_id', 'reference_no', 'reference_number']);
    const utr = pickField(obj, ['utr', 'utr_no', 'utr_number', 'bank_transaction_id', 'transaction_id', 'bank_ref', 'neft_utr']);
    const remittanceNumber = pickField(obj, ['remittance_number', 'remittance_no', 'remittance_id', 'batch_id', 'remittance_ref']);
    const remittanceDateRaw = pickField(obj, ['remittance_processed_date', 'remittance_date', 'processed_date', 'settlement_date', 'payout_date', 'date']);
    const amountRaw = pickField(obj, ['remittance_amount', 'cod_amount', 'collected_amount', 'net_payable', 'amount', 'cod']);
    const statusRaw = pickField(obj, ['status', 'remittance_status', 'state']);

    if (!waybill && !orderId) continue;
    rows.push({
      waybill,
      orderId,
      utr: utr || remittanceNumber,
      remittanceNumber,
      remittanceDate: remittanceDateRaw || new Date().toISOString(),
      remittedAmount: amountRaw ? Number(String(amountRaw).replace(/[^\d.]/g, '')) || null : null,
      status: statusRaw,
    });
  }

  return rows;
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const db = await initDb();

    // Case A: Bulk Delhivery Remittance CSV / records import
    if (body.csvText || Array.isArray(body.records)) {
      const entries = Array.isArray(body.records)
        ? body.records
        : parseRemittanceCsv(body.csvText);

      if (!entries.length) {
        return NextResponse.json(
          { success: false, error: 'No valid Waybill / Order ID rows found in CSV file.' },
          { status: 400 }
        );
      }

      let updatedCount = 0;
      const unmatched = [];
      const updatedOrders = [];

      for (const row of entries) {
        const cleanUtr = String(row.utr || row.remittanceNumber || '').trim();
        if (!cleanUtr) continue;

        const matchClauses = [];
        if (row.waybill) {
          matchClauses.push(
            { 'delhivery.waybill': row.waybill },
            { 'shiprocket.awbCode': row.waybill },
            { trackingNumber: row.waybill }
          );
        }
        if (row.orderId) {
          matchClauses.push({ orderId: row.orderId }, { orderNumber: row.orderId });
        }
        if (matchClauses.length === 0) continue;

        const parsedDate = row.remittanceDate ? new Date(row.remittanceDate) : new Date();
        const safeRemDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

        const setFields = {
          'delhivery.remittanceUtr': cleanUtr,
          'delhivery.remittanceDate': safeRemDate,
          'delhivery.remittanceStatus': 'COMPLETED',
          'shiprocket.remittanceUtr': cleanUtr,
          'shiprocket.remittanceDate': safeRemDate,
          updatedAt: new Date(),
        };
        if (row.remittanceNumber) {
          setFields['delhivery.remittanceNumber'] = row.remittanceNumber;
        }
        if (row.remittedAmount != null && !isNaN(row.remittedAmount)) {
          setFields['delhivery.remittedAmount'] = Number(row.remittedAmount);
        }

        const res = await db.collection('orders').updateMany({ $or: matchClauses }, { $set: setFields });
        if (res.matchedCount > 0) {
          updatedCount += res.matchedCount;
          updatedOrders.push(row.orderId || row.waybill);
        } else {
          unmatched.push(row.waybill || row.orderId);
        }
      }

      return NextResponse.json({
        success: true,
        parsedRows: entries.length,
        updatedCount,
        unmatchedCount: unmatched.length,
        unmatchedSample: unmatched.slice(0, 10),
        updatedOrders: updatedOrders.slice(0, 20),
      });
    }

    // Case B: Single-order manual UTR / remittance recording
    const orderId = String(body.orderId || '').trim();
    const utr = String(body.utr || body.remittanceNumber || '').trim();
    if (!orderId || !utr) {
      return NextResponse.json(
        { success: false, error: 'Order ID and Bank Transaction ID (UTR) are required.' },
        { status: 400 }
      );
    }

    const parsedDate = body.remittanceDate ? new Date(body.remittanceDate) : new Date();
    const safeRemDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const setFields = {
      'delhivery.remittanceUtr': utr,
      'delhivery.remittanceDate': safeRemDate,
      'delhivery.remittanceStatus': 'COMPLETED',
      'shiprocket.remittanceUtr': utr,
      'shiprocket.remittanceDate': safeRemDate,
      updatedAt: new Date(),
    };
    if (body.remittanceNumber) {
      setFields['delhivery.remittanceNumber'] = String(body.remittanceNumber).trim();
    }
    if (body.remittedAmount != null && body.remittedAmount !== '' && !isNaN(Number(body.remittedAmount))) {
      setFields['delhivery.remittedAmount'] = Number(body.remittedAmount);
    }

    const result = await db.collection('orders').updateOne(
      { $or: [{ orderId }, { orderNumber: orderId }] },
      { $set: setFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, error: 'Order not found.' }, { status: 404 });
    }

    const updatedOrder = await db.collection('orders').findOne({ $or: [{ orderId }, { orderNumber: orderId }] });
    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('[COD Remittance API Error]:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save COD remittance details' },
      { status: 500 }
    );
  }
}
