import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { trackDelhiveryOrder } from '@/lib/delhivery';

export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  try {
    const params = await context.params;
    const orderId = params.id;

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const db = await initDb();
    const order = await db.collection('orders').findOne({ orderId });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const waybill = order.delhivery?.waybill || order.shiprocket?.awbCode || order.shiprocket?.shipmentId;

    if (!waybill) {
      return NextResponse.json(
        { error: 'No tracking parameters found' },
        { status: 400 }
      );
    }

    const trackingData = await trackDelhiveryOrder({
      waybill,
      orderId,
    });

    // Auto-sync status with Delhivery live status
    const trackItem = trackingData?.tracking_data?.shipment_track?.[0];
    const currentTrackStatus = trackItem?.status || trackItem?.current_status;
    if (currentTrackStatus) {
      const norm = String(currentTrackStatus).toUpperCase();
      const statusType = String(trackItem?.status_type || '').toUpperCase();
      let syncedStatus = null;
      if (norm === 'DELIVERED' || norm === 'DL' || statusType === 'DL') {
        syncedStatus = 'delivered';
      } else if (norm.includes('RTO') || norm.includes('RETURN') || statusType === 'RT') {
        syncedStatus = 'rto';
      } else if (
        norm.includes('TRANSIT') ||
        norm.includes('DISPATCH') ||
        norm.includes('OUT FOR DELIVERY') ||
        norm.includes('REACHED') ||
        norm.includes('PENDING') ||
        norm === 'OFD'
      ) {
        syncedStatus = 'in_transit';
      } else if (norm === 'MANIFESTED' || norm === 'UD' || norm === 'NOT PICKED') {
        if (order.fulfillmentStatus !== 'pickup_scheduled') {
          syncedStatus = 'ready_to_ship';
        }
      }

      if (syncedStatus && syncedStatus !== order.fulfillmentStatus) {
        await db.collection('orders').updateOne(
          { orderId },
          {
            $set: {
              fulfillmentStatus: syncedStatus,
              'delhivery.status': norm,
              'delhivery.currentStatus': trackItem?.current_status || norm,
              updatedAt: new Date(),
            },
          }
        );
      }
    }

    return NextResponse.json({
      success: true,
      tracking: trackingData,
    });
  } catch (error) {
    console.error('[Track Order API Error]:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve tracking', details: error.message },
      { status: 500 }
    );
  }
}
