import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { trackDelhiveryOrder } from '@/lib/delhivery';
import { fetchRazorpayOrderPayments } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';

function mapDelhiveryStatusToFulfillment(rawStatus = '', rawStatusType = '') {
  const s = String(rawStatus || '').trim().toUpperCase();
  const st = String(rawStatusType || '').trim().toUpperCase();
  if (!s && !st) return null;
  if (s === 'DELIVERED' || s === 'DL' || st === 'DL') return 'delivered';
  if (s.includes('RTO') || s.includes('RETURNED') || s.includes('RETURN') || s.includes('DTO') || st === 'RT') return 'rto';
  if (s === 'CANCELLED' || s === 'CANCELED') return 'cancelled';
  if (
    s.includes('OUT FOR DELIVERY') ||
    s === 'OFD' ||
    s.includes('DISPATCH') ||
    s.includes('TRANSIT') ||
    s.includes('REACHED') ||
    s.includes('PENDING') ||
    s === 'SHIPPED'
  ) {
    return 'in_transit';
  }
  if (s.includes('PICKUP')) return 'pickup_scheduled';
  if (s === 'MANIFESTED' || s === 'UD' || s === 'NOT PICKED') return null;
  return null;
}

export async function POST() {
  try {
    const db = await initDb();
    const updates = [];
    const recoveredOrders = [];

    // 0. Recover unconfirmed Razorpay drafts captured on gateway
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const pendingDrafts = await db
        .collection('orders')
        .find({
          'payment.status': { $in: ['PENDING_PAYMENT', 'PAYMENT_FAILED', 'VERIFICATION_FAILED', 'PENDING'] },
          $or: [
            { 'payment.razorpayOrderId': { $exists: true, $ne: null } },
            { razorpayOrderId: { $exists: true, $ne: null } },
          ],
          createdAt: { $gte: thirtyDaysAgo },
        })
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray();

      await Promise.allSettled(
        pendingDrafts.map(async (draft) => {
          const rzpOrderId = draft.payment?.razorpayOrderId || draft.razorpayOrderId;
          if (!rzpOrderId) return;
          const payments = await fetchRazorpayOrderPayments(rzpOrderId);
          const captured = payments?.items?.find((p) => p.status === 'captured' || p.status === 'authorized');
          if (!captured) return;

          const newPaymentStatus = draft.payment?.method === 'partial_cod' ? 'PARTIAL_PAID' : 'PAID';
          await db.collection('orders').updateOne(
            { _id: draft._id },
            {
              $set: {
                status: 'CONFIRMED',
                fulfillmentStatus: draft.fulfillmentStatus && draft.fulfillmentStatus !== 'pending' ? draft.fulfillmentStatus : 'ready_to_ship',
                'payment.status': newPaymentStatus,
                'payment.razorpayPaymentId': captured.id,
                'payment.gatewayMode': payments.gatewayMode || 'live',
                'payment.updatedAt': new Date(),
                updatedAt: new Date(),
              },
            }
          );

          recoveredOrders.push({
            orderId: draft.orderId,
            paymentId: captured.id,
            paymentStatus: newPaymentStatus,
          });
        })
      );
    } catch (recErr) {
      console.warn('[Sync Razorpay Recovery Warning]:', recErr.message);
    }

    // 1. Sync active Delhivery waybills with live tracking scans
    const activeOrders = await db
      .collection('orders')
      .find({
        'payment.status': { $ne: 'PENDING_PAYMENT' },
        fulfillmentStatus: { $nin: ['cancelled', 'delivered'] },
        $or: [
          { 'delhivery.waybill': { $exists: true, $nin: [null, ''] } },
          { 'shiprocket.awbCode': { $exists: true, $nin: [null, ''] } },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(40)
      .toArray();

    await Promise.allSettled(
      activeOrders.map(async (order) => {
        const waybill = order.delhivery?.waybill || order.shiprocket?.awbCode;
        if (!waybill) return;

        try {
          const trackResult = await trackDelhiveryOrder({ waybill, orderId: order.orderId });
          const trackingData = trackResult?.tracking_data;
          const shipmentTrack = trackingData?.shipment_track?.[0];
          if (!shipmentTrack) return;

          const rawStatus = (shipmentTrack.status || shipmentTrack.current_status || '').toUpperCase();
          const edd = shipmentTrack.edd || trackingData.etd || '';
          const courierName = shipmentTrack.courier_name || 'Delhivery Surface Express';
          const activities = Array.isArray(trackingData.shipment_track_activities)
            ? trackingData.shipment_track_activities
            : [];
          const latestScan = activities[0] || null;
          const mappedFulfillment = mapDelhiveryStatusToFulfillment(rawStatus, shipmentTrack.status_type);
          const isPastPickup = ['in_transit', 'delivered', 'rto'].includes(mappedFulfillment);

          const updateDoc = {
            'delhivery.waybill': waybill,
            'delhivery.status': rawStatus,
            'delhivery.currentStatus': shipmentTrack.current_status || rawStatus,
            'delhivery.courierName': courierName,
            'delhivery.lastSyncedAt': new Date(),
            updatedAt: new Date(),
          };

          if (edd) updateDoc['delhivery.edd'] = edd;
          if (activities.length) updateDoc['delhivery.activities'] = activities;
          if (latestScan?.location) updateDoc['delhivery.currentHub'] = latestScan.location;
          if (latestScan?.activity) updateDoc['delhivery.latestActivity'] = latestScan.activity;
          if (latestScan?.date) updateDoc['delhivery.latestScanAt'] = latestScan.date;
          if (isPastPickup) {
            updateDoc['delhivery.pickupExceptionReason'] = null;
          }

          if (mappedFulfillment && mappedFulfillment !== order.fulfillmentStatus) {
            updateDoc.fulfillmentStatus = mappedFulfillment;
            if (mappedFulfillment === 'delivered') {
              const scanDate = latestScan?.date ? new Date(latestScan.date) : null;
              updateDoc.deliveredAt = scanDate && !isNaN(scanDate.getTime()) ? scanDate : new Date();
            }
          }

          await db.collection('orders').updateOne({ _id: order._id }, { $set: updateDoc });

          updates.push({
            orderId: order.orderId,
            waybill,
            status: rawStatus,
            mappedFulfillment: mappedFulfillment || order.fulfillmentStatus,
          });
        } catch (err) {
          console.warn(`[Delhivery Sync Error for #${order.orderId}]:`, err.message);
        }
      })
    );

    return NextResponse.json({
      success: true,
      syncedCount: updates.length + recoveredOrders.length,
      recoveredCount: recoveredOrders.length,
      recoveredOrders,
      updates,
    });
  } catch (error) {
    console.error('[Delhivery Orders Sync Error]:', error);
    return NextResponse.json({ error: 'Failed to sync with Delhivery', details: error.message }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
