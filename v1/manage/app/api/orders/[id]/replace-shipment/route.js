import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { initDb } from '@/lib/mongodb';
import {
  cancelDelhiveryOrder,
  createDelhiveryShipment,
  requestDelhiveryPickup,
  getDelhiveryLabelUrl,
} from '@/lib/delhivery';

export const dynamic = 'force-dynamic';

export async function POST(request, context) {
  try {
    const params = await context.params;
    const id = params.id;
    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const db = await initDb();
    const orClauses = [{ orderId: id }, { orderNumber: id }, { orderNumber: Number(id) }];
    if (ObjectId.isValid(id) && String(new ObjectId(id)) === id) {
      orClauses.push({ _id: new ObjectId(id) });
    }

    const order = await db.collection('orders').findOne({ $or: orClauses });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const previousWaybill = order.delhivery?.waybill || order.shiprocket?.awbCode || null;
    if (previousWaybill) {
      try {
        await cancelDelhiveryOrder(previousWaybill);
      } catch (cancelErr) {
        console.warn(`[Replace Shipment] Warning cancelling old waybill ${previousWaybill}:`, cancelErr.message);
      }
    }

    const replacementTag = `-R${Date.now().toString().slice(-4)}`;
    const freshOrderPayload = {
      ...order,
      orderId: `${order.orderId}${replacementTag}`,
      originalOrderId: order.orderId,
    };

    const shipmentRes = await createDelhiveryShipment(freshOrderPayload);
    if (!shipmentRes?.success || !shipmentRes?.waybill) {
      throw new Error(shipmentRes?.error || shipmentRes?.manifestWarning || 'Failed to create replacement Delhivery shipment');
    }

    const newWaybill = shipmentRes.waybill;
    const pickupDateStr = new Date().toISOString().split('T')[0];
    let pickupRes = { pickupToken: 'SCHEDULED', pickupScheduledDate: pickupDateStr, pickupLocation: order.pickupLocation || 'Aesthetx Ways Patna Hub' };
    try {
      pickupRes = await requestDelhiveryPickup({ ...order, delhivery: { waybill: newWaybill } }, pickupDateStr);
    } catch (pickupErr) {
      console.warn('[Replace Shipment] Pickup schedule warning:', pickupErr.message);
    }

    const labelUrl = shipmentRes.labelUrl || getDelhiveryLabelUrl(newWaybill);
    const trackingUrl = shipmentRes.trackingUrl || `https://www.delhivery.com/track/package/${newWaybill}`;

    const updateDoc = {
      fulfillmentStatus: 'pickup_scheduled',
      trackingNumber: newWaybill,
      'delhivery.waybill': newWaybill,
      'delhivery.status': 'PICKUP SCHEDULED',
      'delhivery.currentStatus': 'PICKUP SCHEDULED',
      'delhivery.courierName': shipmentRes.courierName || 'Delhivery Surface Express',
      'delhivery.labelUrl': labelUrl,
      'delhivery.trackingUrl': trackingUrl,
      'delhivery.pickupToken': pickupRes.pickupToken || null,
      'delhivery.pickupScheduledDate': pickupRes.pickupScheduledDate || pickupDateStr,
      'delhivery.pickupLocation': pickupRes.pickupLocation || null,
      'delhivery.pickupExceptionReason': null,
      'delhivery.replacedFromAwb': previousWaybill,
      'delhivery.replacedAt': new Date(),
      'delhivery.lastSyncedAt': new Date(),
      'delhivery.isSimulated': false,
      ...(shipmentRes.cost ? { 'delhivery.cost': shipmentRes.cost } : {}),
      ...(shipmentRes.freight ? { 'delhivery.freight': shipmentRes.freight } : {}),
      ...(shipmentRes.zone ? { 'delhivery.zone': shipmentRes.zone } : {}),
      ...(shipmentRes.codCharge != null ? { 'delhivery.codCharge': shipmentRes.codCharge } : {}),
      updatedAt: new Date(),
    };

    const timelineEvent = {
      status: 'pickup_scheduled',
      title: 'Replaced Delhivery Shipment',
      description: `Cancelled previous waybill (${previousWaybill || 'None'}) and created fresh Delhivery waybill ${newWaybill}.`,
      timestamp: new Date(),
    };

    await db.collection('orders').updateOne(
      { _id: order._id },
      { $set: updateDoc, $push: { timeline: timelineEvent } }
    );

    const updatedOrder = await db.collection('orders').findOne({ _id: order._id });

    return NextResponse.json({
      success: true,
      message: `Replaced Delhivery shipment. New waybill: ${newWaybill}`,
      previousAwb: previousWaybill,
      newAwbCode: newWaybill,
      waybill: newWaybill,
      courierName: shipmentRes.courierName || 'Delhivery Surface Express',
      labelUrl,
      pickupDate: pickupRes.pickupScheduledDate || pickupDateStr,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('[Replace Delhivery Shipment Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to replace shipment' }, { status: 500 });
  }
}
