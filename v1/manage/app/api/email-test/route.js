import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import {
  transporter,
  buildAdminOrderNotificationEmail,
  buildCustomerOrderConfirmationEmail,
  buildAdminBillNotificationEmail,
  buildPOSBillConfirmationEmail,
  computeBillDailyStats,
  computeOrderDailyStats,
} from '@/lib/email';

export const dynamic = 'force-dynamic';

const SAMPLE_ORDER = {
  orderId: '594046',
  orderNumber: '594046',
  customer: {
    name: 'Ankush kumar singh',
    email: 'customer@aesthetxways.com',
    mobile: '9876543210',
  },
  shippingAddress: {
    fullName: 'Ankush kumar singh',
    address: 'Hanuman temple, Nalanda begampur natachak',
    city: 'Pavapuri',
    state: 'Bihar',
    pincode: '803111',
  },
  items: [
    {
      name: 'ACCIDENTAL ICE BLUE BAGGY',
      size: 'M',
      quantity: 1,
      priceNumber: 1199,
    },
  ],
  totalAmount: 1278,
  payment: { method: 'partial_cod', advancePaid: 200, balanceDue: 1078 },
  delhivery: { waybill: '57859010000265' },
  createdAt: new Date().toISOString(),
};

const SAMPLE_BILL = {
  billNumber: '841264',
  branch: 'patna',
  storeName: 'AESTHETX WAYS (PATNA)',
  customerName: 'Walk-in Customer',
  customerPhone: '8008439762',
  customerEmail: 'customer@aesthetxways.com',
  items: [
    { name: 'ESPRESSO PLAID BOXY FLANNEL SHIRT', size: 'L', quantity: 1, price: 1399 },
  ],
  subtotal: 1399,
  discountAmount: 0,
  tax: 0,
  total: 1399,
  paymentMethod: 'upi',
  createdBy: 'Admin Cashier',
  createdAt: new Date().toISOString(),
};

async function loadOrderAndBill(orderIdParam, billNumberParam) {
  try {
    const db = await initDb();
    const [recentOrders, recentBills, selectedOrder, selectedBill] = await Promise.all([
      db.collection('orders').find({}, { projection: { orderId: 1, totalAmount: 1, 'customer.name': 1, createdAt: 1 } }).sort({ createdAt: -1 }).limit(15).toArray(),
      db.collection('bills').find({}, { projection: { billNumber: 1, total: 1, customerName: 1, branch: 1, createdAt: 1 } }).sort({ createdAt: -1 }).limit(15).toArray(),
      orderIdParam
        ? db.collection('orders').findOne({ $or: [{ orderId: orderIdParam }, { orderNumber: orderIdParam }] })
        : db.collection('orders').findOne({}, { sort: { createdAt: -1 } }),
      billNumberParam
        ? db.collection('bills').findOne({ billNumber: billNumberParam })
        : db.collection('bills').findOne({}, { sort: { createdAt: -1 } }),
    ]);

    const order = selectedOrder || SAMPLE_ORDER;
    const bill = selectedBill || SAMPLE_BILL;
    const [orderDailyStats, billDailyStats] = await Promise.all([
      computeOrderDailyStats(db, order),
      computeBillDailyStats(db, bill),
    ]);

    return {
      order,
      bill,
      orderDailyStats,
      billDailyStats,
      recentOrders: recentOrders.map((o) => ({
        orderId: o.orderId,
        label: `#${o.orderId} — ₹${Number(o.totalAmount || 0).toLocaleString('en-IN')} (${o.customer?.name || 'Customer'})`,
      })),
      recentBills: recentBills.map((b) => ({
        billNumber: b.billNumber,
        label: `#${b.billNumber} — ₹${Number(b.total || 0).toLocaleString('en-IN')} (${String(b.branch || 'patna').toUpperCase()})`,
      })),
    };
  } catch (err) {
    console.warn('[Email Test] Mongo fallback to sample data:', err.message);
    return {
      order: SAMPLE_ORDER,
      bill: SAMPLE_BILL,
      orderDailyStats: { orderCount: 1, revenue: SAMPLE_ORDER.totalAmount, itemsSold: 1 },
      billDailyStats: { billCount: 5, revenue: SAMPLE_BILL.total, itemsSold: 5 },
      recentOrders: [{ orderId: SAMPLE_ORDER.orderId, label: `#${SAMPLE_ORDER.orderId} (Sample)` }],
      recentBills: [{ billNumber: SAMPLE_BILL.billNumber, label: `#${SAMPLE_BILL.billNumber} (Sample)` }],
    };
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderIdParam = searchParams.get('orderId') || '';
  const billNumberParam = searchParams.get('billNumber') || '';

  const { order, bill, orderDailyStats, billDailyStats, recentOrders, recentBills } = await loadOrderAndBill(orderIdParam, billNumberParam);

  const previews = {
    admin_order: buildAdminOrderNotificationEmail(order, orderDailyStats),
    customer_order: buildCustomerOrderConfirmationEmail(order),
    admin_bill: buildAdminBillNotificationEmail(bill, billDailyStats),
    customer_bill: buildPOSBillConfirmationEmail(bill),
  };

  return NextResponse.json({
    success: true,
    orderId: order?.orderId || SAMPLE_ORDER.orderId,
    billNumber: bill?.billNumber || SAMPLE_BILL.billNumber,
    recentOrders,
    recentBills,
    previews,
  });
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const type = body.type || 'admin_order';
    const to = String(body.to || 'thilak8797@gmail.com').trim();
    if (!to || !to.includes('@')) {
      return NextResponse.json({ success: false, error: 'Valid recipient email is required' }, { status: 400 });
    }

    const { order, bill, orderDailyStats, billDailyStats } = await loadOrderAndBill(body.orderId || '', body.billNumber || '');

    let built = null;
    if (type === 'admin_order') {
      built = buildAdminOrderNotificationEmail(order, orderDailyStats);
    } else if (type === 'customer_order') {
      built = buildCustomerOrderConfirmationEmail(order);
    } else if (type === 'admin_bill') {
      built = buildAdminBillNotificationEmail(bill, billDailyStats);
    } else if (type === 'customer_bill') {
      built = buildPOSBillConfirmationEmail(bill);
    }

    if (!built) {
      return NextResponse.json({ success: false, error: `Unknown template type: ${type}` }, { status: 400 });
    }

    const from = process.env.EMAIL_FROM || '"Aesthetx Ways" <support@sonushoe.in>';
    const info = await transporter.sendMail({
      from,
      to,
      subject: built.subject,
      html: built.html,
    });

    return NextResponse.json({
      success: true,
      messageId: info.messageId,
      to,
      subject: built.subject,
    });
  } catch (err) {
    console.error('[Email Test POST Error]:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to send test email' }, { status: 500 });
  }
}
