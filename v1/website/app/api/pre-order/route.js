import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const productId = String(body.productId || '').trim();
    const productName = String(body.productName || '').trim();
    const size = String(body.size || 'Standard').trim();
    const name = String(body.name || '').trim();
    const rawPhone = String(body.phone || '').replace(/\D/g, '').slice(-10);

    if (!productId || !productName) {
      return NextResponse.json(
        { success: false, error: 'Product information is required' },
        { status: 400 }
      );
    }

    if (!rawPhone || rawPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile number' },
        { status: 400 }
      );
    }

    const db = await initDb();
    const doc = {
      productId,
      productName,
      size,
      customerName: name || 'Customer',
      customerPhone: rawPhone,
      status: 'pending',
      createdAt: new Date(),
    };

    const result = await db.collection('preOrders').insertOne(doc);

    return NextResponse.json({
      success: true,
      preOrderId: String(result.insertedId),
      message: 'Pre-order request submitted',
    });
  } catch (error) {
    console.error('[Pre-Order POST Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit pre-order request' },
      { status: 500 }
    );
  }
}
