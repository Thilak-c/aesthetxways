import { after, NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { computeCodVoteDailyStats, sendAdminCodVoteEmail } from '@/lib/email';

function normalizeEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  return clean.includes('@') ? clean : '';
}

function normalizeMobile10(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : '';
}

function buildVoterFilter({ email, mobile, voterId }) {
  const clauses = [];
  const normEmail = normalizeEmail(email);
  const normMobile = normalizeMobile10(mobile);
  const normVoterId = String(voterId || '').trim();

  if (normEmail) {
    clauses.push({ customerEmailLower: normEmail }, { 'customer.email': normEmail });
  }
  if (normMobile) {
    clauses.push({ customerMobile10: normMobile }, { 'customer.mobile': normMobile });
  }
  if (normVoterId) {
    clauses.push({ voterId: normVoterId });
  }
  return clauses.length > 0 ? { $or: clauses } : null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filter = buildVoterFilter({
      email: searchParams.get('email'),
      mobile: searchParams.get('mobile'),
      voterId: searchParams.get('voterId'),
    });
    if (!filter) {
      return NextResponse.json({ success: true, voted: false });
    }
    const db = await initDb();
    const existing = await db.collection('cod_votes').findOne(filter, { projection: { _id: 1, voteId: 1 } });
    return NextResponse.json({ success: true, voted: Boolean(existing) });
  } catch (err) {
    console.warn('[COD Vote GET Error]:', err?.message || err);
    return NextResponse.json({ success: true, voted: false });
  }
}

async function persistAndNotifyCodVote(voteDoc) {
  let dailyStats = null;
  try {
    const db = await initDb();
    const filter = buildVoterFilter({
      email: voteDoc.customerEmailLower,
      mobile: voteDoc.customerMobile10,
      voterId: voteDoc.voterId,
    });
    if (filter) {
      const existing = await db.collection('cod_votes').findOne(filter, { projection: { _id: 1 } });
      if (existing) {
        return;
      }
    }

    const missingImgIds = voteDoc.items
      .filter((it) => !it.image && it.productId)
      .map((it) => it.productId);
    if (missingImgIds.length > 0) {
      const matched = await db.collection('products').find({
        $or: [{ itemId: { $in: missingImgIds } }, { slug: { $in: missingImgIds } }, { id: { $in: missingImgIds } }],
      }).toArray();
      const imgMap = new Map();
      matched.forEach((p) => {
        const img = p.mainImage || p.image || '';
        if (img) [p.itemId, p.slug, p.id].filter(Boolean).forEach((k) => imgMap.set(k, img));
      });
      voteDoc.items = voteDoc.items.map((it) => ({
        ...it,
        image: it.image || imgMap.get(it.productId) || '',
      }));
    }
    await db.collection('cod_votes').insertOne(voteDoc);
    dailyStats = await computeCodVoteDailyStats(db, voteDoc);
  } catch (dbErr) {
    console.warn('[COD Vote] MongoDB write failed, continuing with email notification:', dbErr?.message || dbErr);
  }

  try {
    await sendAdminCodVoteEmail(voteDoc, dailyStats);
  } catch (mailErr) {
    console.error('[COD Vote Background Email Error]:', mailErr);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const customerDetails = body?.customerDetails || body?.customer || {};
    const orderTotal = Number(body?.orderTotal || 0);
    const shippingFee = Number(body?.shippingFee || 0);
    const forwardedIp = String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const voterId = String(body?.voterId || forwardedIp || '').trim();

    const customerName = String(customerDetails.name || customerDetails.fullName || 'Guest Shopper').trim();
    const customerEmail = normalizeEmail(customerDetails.email);
    const customerMobile10 = normalizeMobile10(customerDetails.mobile || customerDetails.phone);
    const voteId = `COD-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();

    const voteDoc = {
      voteId,
      orderNumber: voteId,
      type: 'cod_vote',
      createdAt: now,
      totalAmount: orderTotal,
      orderTotal,
      shippingFee,
      voterId,
      customerEmailLower: customerEmail,
      customerMobile10,
      customer: {
        name: customerName,
        mobile: customerDetails.mobile || customerDetails.phone || '',
        email: customerEmail || customerDetails.email || '',
      },
      shippingAddress: {
        name: customerName,
        mobile: customerDetails.mobile || customerDetails.phone || '',
        email: customerDetails.email || '',
        houseNo: customerDetails.houseNo || '',
        street: customerDetails.street || customerDetails.roadArea || '',
        roadArea: customerDetails.roadArea || customerDetails.street || '',
        city: customerDetails.city || '',
        state: customerDetails.state || '',
        pincode: customerDetails.pincode || '',
      },
      items: items.map((it) => ({
        productId: it.productId || it.id || '',
        name: it.name || 'Product',
        priceNumber: Number(it.priceNumber || it.price || 0),
        quantity: Number(it.quantity || 1),
        size: it.size || 'OS',
        image: it.image || it.mainImage || '',
        isPreOrder: Boolean(it.isPreOrder),
      })),
    };

    after(() => persistAndNotifyCodVote(voteDoc));

    return NextResponse.json({
      success: true,
      voteId,
      message: 'Your vote to enable Cash on Delivery has been recorded.',
    });
  } catch (error) {
    console.error('[COD Vote Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to submit COD vote' },
      { status: 500 }
    );
  }
}
