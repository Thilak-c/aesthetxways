import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';
import { assignDelhiveryAWB, requestDelhiveryPickup, getDelhiveryLabelUrl } from '@/lib/delhivery';
import { sendMockWhatsAppMessage } from '@/lib/whatsapp';
import { sendShippingNotificationEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

/**
 * 1-Click Delhivery Dispatch Pipeline:
 * 1. Manifests order / assigns Delhivery waybill if missing
 * 2. Requests Delhivery warehouse pickup
 * 3. Builds label URL & triggers customer notifications
 */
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

    const customer = order.customer || {};
    const customerPhone = customer.mobile || order.shippingAddress?.mobile || order.address?.mobile || '';
    const customerName =
      customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || 'Customer';

    const existingWaybill = order.delhivery?.waybill || order.shiprocket?.awbCode;
    const isCancelled = order.fulfillmentStatus === 'cancelled' || order.delhivery?.status === 'CANCELLED';

    let awbResult;
    if (existingWaybill && !isCancelled) {
      awbResult = {
        waybill: existingWaybill,
        awbCode: existingWaybill,
        courierName: order.delhivery?.courierName || 'Delhivery Surface Express',
        cost: order.delhivery?.cost || null,
        freight: order.delhivery?.freight || null,
        zone: order.delhivery?.zone || null,
        codCharge: order.delhivery?.codCharge || null,
      };
    } else {
      awbResult = await assignDelhiveryAWB(order);
    }

    const waybill = awbResult.waybill || awbResult.awbCode;
    if (!awbResult.waybill && awbResult.success === false) {
      return NextResponse.json(
        { success: false, error: awbResult.error || 'Failed to generate Delhivery waybill' },
        { status: 400 }
      );
    }

    const labelUrl = awbResult.labelUrl || getDelhiveryLabelUrl(waybill);
    const trackingUrl = awbResult.trackingUrl || `https://www.delhivery.com/track/package/${waybill}`;

    const pickupResult = await requestDelhiveryPickup({
      ...order,
      delhivery: { ...(order.delhivery || {}), waybill },
    });

    if (!pickupResult.success) {
      await db.collection('orders').updateOne(
        { _id: order._id },
        {
          $set: {
            trackingNumber: waybill,
            'delhivery.waybill': waybill,
            'delhivery.courierName': awbResult.courierName || 'Delhivery Surface Express',
            'delhivery.labelUrl': labelUrl,
            'delhivery.trackingUrl': trackingUrl,
            updatedAt: new Date(),
          },
        }
      );
      return NextResponse.json(
        { success: false, error: pickupResult.error || 'Failed to schedule pickup with Delhivery', waybill },
        { status: 400 }
      );
    }

    let waResult = null;
    if (customerPhone) {
      try {
        waResult = await sendMockWhatsAppMessage({
          phone: customerPhone,
          recipientName: customerName,
          template: 'READY_TO_SHIP',
          orderId: order.orderId,
          courierName: awbResult.courierName || 'Delhivery Surface Express',
          awbCode: waybill,
          totalAmount: order.totalAmount,
        });
      } catch (_) {}
    }

    let emailResult = null;
    if (customer.email) {
      try {
        emailResult = await sendShippingNotificationEmail(
          order,
          waybill,
          awbResult.courierName || 'Delhivery Surface Express'
        );
      } catch (emErr) {
        console.warn(`[1-Click Dispatch] Email warning for #${order.orderId}:`, emErr.message);
      }
    }

    const updateDoc = {
      fulfillmentStatus: 'pickup_scheduled',
      trackingNumber: waybill,
      'delhivery.waybill': waybill,
      'delhivery.status': 'PICKUP SCHEDULED',
      'delhivery.currentStatus': 'PICKUP SCHEDULED',
      'delhivery.courierName': awbResult.courierName || 'Delhivery Surface Express',
      'delhivery.labelUrl': labelUrl,
      'delhivery.trackingUrl': trackingUrl,
      'delhivery.pickupToken': pickupResult.pickupToken,
      'delhivery.pickupScheduledDate': pickupResult.pickupScheduledDate,
      'delhivery.pickupLocation': pickupResult.pickupLocation,
      'delhivery.pickupScheduledAt': new Date(),
      'delhivery.pickupExceptionReason': null,
      'delhivery.lastSyncedAt': new Date(),
      'delhivery.isSimulated': false,
      ...(awbResult.cost ? { 'delhivery.cost': awbResult.cost } : {}),
      ...(awbResult.freight ? { 'delhivery.freight': awbResult.freight } : {}),
      ...(awbResult.zone ? { 'delhivery.zone': awbResult.zone } : {}),
      ...(awbResult.codCharge != null ? { 'delhivery.codCharge': awbResult.codCharge } : {}),
      updatedAt: new Date(),
    };

    const pushOps = {
      timeline: {
        status: 'pickup_scheduled',
        title: 'Dispatched via Delhivery',
        description: `Assigned Delhivery waybill ${waybill}. Pickup scheduled for ${pickupResult.pickupScheduledDate} at ${pickupResult.pickupLocation}.`,
        timestamp: new Date(),
      },
    };
    if (waResult) pushOps.whatsappLogs = waResult;
    if (emailResult) {
      pushOps.emailLogs = {
        type: 'DISPATCHED',
        sentAt: new Date(),
        to: customer.email,
        awbCode: waybill,
        courier: awbResult.courierName || 'Delhivery Surface Express',
        success: emailResult.success !== false,
      };
    }

    await db.collection('orders').updateOne({ _id: order._id }, { $set: updateDoc, $push: pushOps });
    const updatedOrder = await db.collection('orders').findOne({ _id: order._id });

    return NextResponse.json({
      success: true,
      message: `Dispatched with ${awbResult.courierName || 'Delhivery'} — Pickup scheduled for ${pickupResult.pickupScheduledDate}`,
      waybill,
      awbCode: waybill,
      courierName: awbResult.courierName || 'Delhivery Surface Express',
      rate: awbResult.cost || null,
      pickupDate: pickupResult.pickupScheduledDate,
      pickupToken: pickupResult.pickupToken,
      labelUrl,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('[Delhivery 1-Click Dispatch Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to dispatch order' }, { status: 500 });
  }
}
