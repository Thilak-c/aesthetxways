import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { computeCodVoteDailyStats, sendAdminCodVoteEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const customerDetails = body?.customerDetails || body?.customer || {};
    const orderTotal = Number(body?.orderTotal || 0);
    const shippingFee = Number(body?.shippingFee || 0);

    const customerName = String(customerDetails.name || customerDetails.fullName || 'Guest Shopper').trim();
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
      customer: {
        name: customerName,
        mobile: customerDetails.mobile || customerDetails.phone || '',
        email: customerDetails.email || '',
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

    let dailyStats = null;
    try {
      const db = await initDb();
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

    const emailResult = await sendAdminCodVoteEmail(voteDoc, dailyStats);
    if (!emailResult?.success) {
      return NextResponse.json(
        { success: false, message: emailResult?.error || 'Failed to send COD vote notification' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      voteId,
      message: 'Your vote to enable Cash on Delivery has been sent.',
    });
  } catch (error) {
    console.error('[COD Vote Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to submit COD vote' },
      { status: 500 }
    );
  }
}
