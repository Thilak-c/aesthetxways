import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { getDelhiveryLabelUrl } from '@/lib/delhivery';

export const dynamic = 'force-dynamic';

export async function POST(request, context) {
  try {
    const params = await context.params;
    const orderId = params.id;
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const db = await initDb();
    const order = await db.collection('orders').findOne({
      $or: [{ orderId }, { orderNumber: orderId }, { orderNumber: Number(orderId) }],
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const waybill = order.delhivery?.waybill || order.shiprocket?.awbCode;
    if (!waybill) {
      return NextResponse.json(
        { error: 'Waybill has not been generated on Delhivery yet' },
        { status: 400 }
      );
    }

    const labelUrl = `/api/orders/${encodeURIComponent(order.orderId)}/label`;
    const directUrl = getDelhiveryLabelUrl(waybill);

    await db.collection('orders').updateOne(
      { _id: order._id },
      {
        $set: {
          'delhivery.labelUrl': directUrl,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      labelUrl,
      directUrl,
      waybill,
    });
  } catch (err) {
    console.error('[Generate Delhivery Label Error]:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
