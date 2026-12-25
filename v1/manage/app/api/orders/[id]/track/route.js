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

    // Auto-sync status and full scan activities with Delhivery live status
    const trackItem = trackingData?.tracking_data?.shipment_track?.[0];
    const activities = Array.isArray(trackingData?.tracking_data?.shipment_track_activities)
      ? trackingData.tracking_data.shipment_track_activities
      : [];
    const latestScan = activities[0] || null;
    const currentTrackStatus = trackItem?.status || trackItem?.current_status;
    if (currentTrackStatus || activities.length > 0) {
      const norm = String(currentTrackStatus || '').toUpperCase();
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

      const updateFields = {
        updatedAt: new Date(),
        'delhivery.lastSyncedAt': new Date(),
      };
      if (norm) updateFields['delhivery.status'] = norm;
      if (trackItem?.current_status || norm) updateFields['delhivery.currentStatus'] = trackItem?.current_status || norm;
      if (trackItem?.edd) updateFields['delhivery.edd'] = trackItem.edd;
      if (activities.length > 0) updateFields['delhivery.activities'] = activities;
      if (latestScan?.location) updateFields['delhivery.currentHub'] = latestScan.location;
      if (latestScan?.activity) updateFields['delhivery.latestActivity'] = latestScan.activity;
      if (latestScan?.date) updateFields['delhivery.latestScanAt'] = latestScan.date;
      if (syncedStatus && syncedStatus !== order.fulfillmentStatus) {
        updateFields.fulfillmentStatus = syncedStatus;
        if (syncedStatus === 'delivered') updateFields.deliveredAt = new Date();
      }

      await db.collection('orders').updateOne({ orderId }, { $set: updateFields });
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
