import nodemailer from 'nodemailer';
import { PRE_ORDER_DELIVERY_LABEL } from './deliveryDate.js';

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: true,
  auth: {
    user: process.env.EMAIL_USER || process.env.SMTP_USER || 'support@sonushoe.in',
    pass: process.env.EMAIL_PASS || process.env.SMTP_PASS || 'Narzo50pro@',
  },
});

export function isReservedTestEmail(email) {
  if (!email || typeof email !== 'string') return true;
  const lower = email.toLowerCase().trim();
  const domain = lower.split('@')[1] || '';
  return (
    domain.endsWith('example.com') ||
    domain.endsWith('example.org') ||
    domain.endsWith('example.net') ||
    domain.endsWith('.test') ||
    domain.endsWith('.invalid') ||
    domain.endsWith('.localhost')
  );
}

/**
 * Send an email verification OTP code to the user
 */
export async function sendVerificationEmail({ to, name, code }) {
  const from = process.env.EMAIL_FROM || `"Aesthetx Ways" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'support@sonushoe.in'}>`;
  const otp = code || '123456';

  const mailOptions = {
    from,
    to,
    subject: `${otp} is your Aesthetx Ways verification code`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #111827; padding: 20px 0;">
        <p style="margin: 0 0 20px 0;">We received a request to verify this email address for your Aesthetx Ways account.</p>
        <p style="margin: 0 0 20px 0;">Enter this verification code:</p>
        <p style="margin: 0 0 20px 0; font-size: 24px; font-weight: 700; letter-spacing: 0.15em; font-family: monospace; color: #111827;">${otp}</p>
        <p style="margin: 0 0 20px 0;">This code is valid for 5 minutes. Don't share this code with anyone. Aesthetx Ways will never ask you for your verification code.</p>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
}

function formatOrdinal(n) {
  const num = Math.max(1, Number(n) || 1);
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1: return `${num}st`;
    case 2: return `${num}nd`;
    case 3: return `${num}rd`;
    default: return `${num}th`;
  }
}

function getIstDayBounds(refDate) {
  const created = refDate ? new Date(refDate) : new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(created.getTime() + istOffsetMs);
  const y = istDate.getUTCFullYear();
  const m = istDate.getUTCMonth();
  const d = istDate.getUTCDate();
  const dayStartUtc = new Date(Date.UTC(y, m, d) - istOffsetMs);
  const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 * 60 * 1000 - 1);
  return { dayStartUtc, dayEndUtc };
}

export async function computeOrderDailyStats(db, order) {
  const { dayStartUtc, dayEndUtc } = getIstDayBounds(order?.createdAt);

  const dayOrders = await db
    .collection('orders')
    .find({
      'payment.status': { $ne: 'PENDING_PAYMENT' },
      $or: [
        { createdAt: { $gte: dayStartUtc, $lte: dayEndUtc } },
        { createdAt: { $gte: dayStartUtc.toISOString(), $lte: dayEndUtc.toISOString() } },
      ],
    })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();

  const targetId = String(order?.orderNumber || order?.orderId || '');
  const idx = targetId
    ? dayOrders.findIndex((o) => String(o.orderNumber || o.orderId) === targetId)
    : -1;
  const scoped = idx >= 0 ? dayOrders.slice(0, idx + 1) : dayOrders;

  const fallbackTotal = Number(order?.totalAmount || order?.orderTotal || 0);
  const fallbackItems = Array.isArray(order?.items)
    ? order.items.reduce((s, it) => s + Number(it.quantity || 1), 0)
    : 0;

  return {
    orderCount: scoped.length || 1,
    revenue: scoped.reduce((s, o) => s + Number(o.totalAmount || o.orderTotal || 0), 0) || fallbackTotal,
    itemsSold:
      scoped.reduce(
        (s, o) => s + (Array.isArray(o.items) ? o.items.reduce((x, it) => x + Number(it.quantity || 1), 0) : 0),
        0
      ) || fallbackItems,
  };
}

export async function computeCodVoteDailyStats(db, voteDoc) {
  const { dayStartUtc, dayEndUtc } = getIstDayBounds(voteDoc?.createdAt);
  const dayVotes = await db
    .collection('cod_votes')
    .find({ createdAt: { $gte: dayStartUtc, $lte: dayEndUtc } })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();
  const totalVotesAllTime = await db.collection('cod_votes').countDocuments();

  const fallbackTotal = Number(voteDoc?.totalAmount || voteDoc?.orderTotal || 0);
  const fallbackItems = Array.isArray(voteDoc?.items)
    ? voteDoc.items.reduce((s, it) => s + Number(it.quantity || 1), 0)
    : 0;

  return {
    orderCount: dayVotes.length || 1,
    revenue: dayVotes.reduce((s, v) => s + Number(v.totalAmount || v.orderTotal || 0), 0) || fallbackTotal,
    itemsSold:
      dayVotes.reduce(
        (s, v) => s + (Array.isArray(v.items) ? v.items.reduce((x, it) => x + Number(it.quantity || 1), 0) : 0),
        0
      ) || fallbackItems,
    totalVotesAllTime: totalVotesAllTime || 1,
  };
}

/**
 * Shared Order Confirmation / Admin Order / Admin COD Vote Email Builder
 */
export function buildOrderEmailTemplate(order, { isAdmin = false, dailyStats = null, isCodVote = false } = {}) {
  if (!order) return null;

  const showAdmin = isAdmin || isCodVote;
  const customer = order.customer || order.customerDetails || {};
  const rawCustomerName = customer.name || customer.fullName || 'Customer';
  const orderId = String(order.orderNumber || order.orderId || order.voteId || (isCodVote ? 'COD-VOTE' : 'ORDER'));
  const customerName = escapeHtml(rawCustomerName);
  const customerPhone = escapeHtml(customer.mobile || customer.phone || order.shippingAddress?.mobile || '');
  const customerEmail = escapeHtml(customer.email || order.shippingAddress?.email || '');
  const addr = order.shippingAddress || order.address || customer.address || {};
  const addrStr = escapeHtml(
    [addr.address, addr.houseNo, addr.street || addr.roadArea, addr.city, addr.state, addr.pincode]
      .filter(Boolean)
      .join(', ')
  );

  const items = Array.isArray(order.items) ? order.items : [];
  const isPreOrderOrder = Boolean(order.isPreOrder || items.some((it) => it?.isPreOrder));
  const total = Number(order.totalAmount || order.orderTotal || 0);
  const isPartialCod = order.payment?.method === 'partial_cod' || String(order.paymentMethod || '').toLowerCase() === 'partial_cod';
  const advancePaid = isPartialCod ? Number(order.payment?.advancePaid ?? 200) : total;
  const balanceDue = isPartialCod ? Math.max(0, total - advancePaid) : 0;

  const baseDate = order.createdAt ? new Date(order.createdAt) : new Date();
  const edd = new Date(baseDate);
  edd.setDate(edd.getDate() + 3);
  const expectedDateDisplay = isPreOrderOrder
    ? PRE_ORDER_DELIVERY_LABEL
    : (order.estimatedDelivery || edd.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }));

  const orderWeekday = baseDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long' });
  const orderTime = baseDate.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
  const orderDate = baseDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });
  const orderPlacedDisplay = `${orderWeekday}, ${orderTime} • ${orderDate}`;

  const fallbackItems = items.reduce((s, it) => s + Number(it.quantity || 1), 0);
  const stats = {
    orderCount: Number(dailyStats?.orderCount) || 1,
    revenue: Number(dailyStats?.revenue ?? total) || 0,
    itemsSold: Number(dailyStats?.itemsSold ?? fallbackItems) || 0,
  };

  const awbCode = order.delhivery?.waybill || order.shiprocket?.awbCode;
  const isAwbAssigned = Boolean(
    awbCode &&
    typeof awbCode === 'string' &&
    awbCode.trim() !== '' &&
    !awbCode.toLowerCase().includes('pending')
  );

  const itemsHtmlArray = [];
  const billItemsHtmlArray = [];

  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const itemPrice = Number(it.priceNumber || it.price || 0);
    const itemQty = Number(it.quantity || 1);
    const itemTotal = itemPrice * itemQty;
    const rawImg = it.image || it.mainImage || '';
    const itemImg = rawImg
      ? (rawImg.startsWith('http') ? rawImg : (rawImg.startsWith('/api/uploads') ? `https://manage.aesthetxways.com${rawImg}` : `https://aesthetxways.com${rawImg.startsWith('/') ? '' : '/'}${rawImg}`))
      : 'https://aesthetxways.com/logo.jpg';
    const safeName = escapeHtml(it.name || 'Aesthetx Ways Apparel');

    const imgTag = `<img src="${escapeHtml(itemImg)}" alt="${safeName}" style="width: 130px; height: 130px; object-fit: contain; display: block; border: 0;" />`;

    itemsHtmlArray.push(`
      <tr>
        <td style="padding-bottom: 24px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="130" style="vertical-align: top;">
                <div style="width: 130px; height: 130px; background-color: #f5f5f5; border-radius: 8px; overflow: hidden; text-align: center;">
                  ${imgTag}
                </div>
              </td>
              <td style="vertical-align: top; padding-left: 16px;">
                <div style="font-size: 18px; font-weight: 500; font-family: 'Helvetica Now Text Medium', sans-serif; color: #111111; margin-bottom: 2px; line-height: 1.2;">
                  ₹ ${itemPrice.toLocaleString('en-IN')}
                </div>
                <div style="font-size: 16px; font-weight: 500; font-family: 'Helvetica Now Text Medium', sans-serif; color: #111111; margin-bottom: 4px; line-height: 1.2;">
                  ${safeName}
                </div>
                <div style="font-size: 13.5px; color: #707072; margin-bottom: 2px;">
                  ${it.isPreOrder || isPreOrderOrder ? 'Sold Out • Pre-Order Reserved' : 'Premium Streetwear Edition'}
                </div>
                <div style="font-size: 13.5px; color: #707072; margin-bottom: 2px;">
                  ${it.isPreOrder || isPreOrderOrder ? 'Pre-Order • Ships once back in stock' : 'Usually ships in 1-2 days'}
                </div>
                <div style="font-size: 13.5px; color: #707072; margin-bottom: 6px;">
                  Easy Exchange & Return
                </div>
                <div style="font-size: 14px; font-weight: 500; color: #111111;">
                  Size ${escapeHtml(it.size || 'OS')}${itemQty > 1 ? ` (Qty: ${itemQty})` : ''}${it.isPreOrder || isPreOrderOrder ? ' <span style="color: #b07800; font-weight: 600;">• Pre-Order</span>' : ''}
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `);

    billItemsHtmlArray.push(`
      <tr>
        <td style="font-size: 14.5px; color: #111111; padding-bottom: 12px;">
          ${safeName}${itemQty > 1 ? ` (${itemQty}x)` : ''}
        </td>
        <td align="right" style="font-size: 14.5px; font-weight: 500; color: #111111; padding-bottom: 12px;">
          ₹ ${itemTotal.toLocaleString('en-IN')}
        </td>
      </tr>
    `);
  }

  const lineCell = `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
      <tr><td style="height: 6px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
      <tr><td bgcolor="#e5e5e5" style="height: 2px; background-color: #e5e5e5; font-size: 0; line-height: 0;"></td></tr>
      <tr><td style="height: 6px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
    </table>
  `;

  const emptyCell = `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
      <tr><td style="height: 14px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
    </table>
  `;

  const manageUrl = `https://manage.aesthetxways.com/website/orders?q=${encodeURIComponent(orderId)}`;
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>Order Confirmation #${escapeHtml(orderId)}</title>
  <style>
    * { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important; }
    h1, h2, h3, strong, b { font-weight: 600 !important; }
    body { margin: 0; padding: 0; background-color: #ffffff; color: #111111; }
  </style>
</head>
<body bgcolor="#ffffff" style="margin: 0; padding: 0; background-color: #ffffff; color: #111111;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff">
    <tr>
      <td align="center" bgcolor="#ffffff" style="padding: 24px 16px; background-color: #ffffff;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width: 480px; background-color: #ffffff; text-align: left;">
          
          <!-- TOP NAVBAR: Aesthetx Ways Logo -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 28px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="vertical-align: middle;">
                    <img src="https://aesthetxways.com/logo.jpg" alt="Aesthetx Ways" style="height: 32px; width: auto; max-width: 140px; display: block; border: 0;" />
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    <span style="font-size: 12px; font-weight: 600; letter-spacing: 0.1em; color: #707072; text-transform: uppercase;">${isCodVote ? 'COD VOTE' : (showAdmin ? (isPreOrderOrder ? 'NEW PRE-ORDER' : 'NEW ORDER') : (isPreOrderOrder ? 'PRE-ORDER CONFIRMED' : 'CONFIRMED'))}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- THANK YOU / ADMIN HEADING -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 24px; background-color: #ffffff;">
              <h1 style="font-size: 26px; font-weight: 600; color: #111111; margin: 0 0 6px; letter-spacing: -0.02em; line-height: 1.2;">
                ${isCodVote ? `${customerName} wants COD` : (showAdmin ? `New ${isPreOrderOrder ? 'Pre-Order' : 'Order'} from ${customerName}` : `Thank you, ${customerName}!`)}
              </h1>
              <div style="font-size: 13.5px; color: #707072; margin: 0;">
                ${isCodVote ? 'Vote ID' : (isPreOrderOrder ? 'Pre-Order ID' : 'Order ID')}: <strong>#${escapeHtml(orderId)}</strong>
              </div>
              ${isCodVote ? `
              <div style="margin-top: 10px;">
                <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background-color: #fffbeb; border: 1px solid #fde68a; color: #b07800; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;">
                  Voted to Make COD Available
                </span>
              </div>` : (isPreOrderOrder ? `
              <div style="margin-top: 10px;">
                <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background-color: #fffbeb; border: 1px solid #fde68a; color: #b07800; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;">
                  Pre-Order Reserved
                </span>
              </div>` : '')}
            </td>
          </tr>

          <!-- EXPECTED DELIVERY / ORDER TIME -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 28px; background-color: #ffffff;">
              <div style="font-size: 12px; font-weight: 600; color: #047857; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px;">
                ${isCodVote ? 'VOTED AT' : (showAdmin ? 'ORDERED AT' : (isPreOrderOrder ? 'PRE-ORDER EXPECTED DELIVERY' : 'EXPECTED DELIVERY DATE'))}
              </div>
              <div style="font-size: 22px; font-weight: 600; color: #111111; letter-spacing: -0.02em;">
                ${showAdmin ? orderPlacedDisplay : escapeHtml(expectedDateDisplay)}
              </div>
              ${isCodVote ? `<div style="font-size: 12.5px; color: #707072; margin-top: 4px;">Requested Payment Method: Cash on Delivery</div>` : (showAdmin ? `<div style="font-size: 12.5px; color: #707072; margin-top: 4px;">Estimated Delivery: ${escapeHtml(expectedDateDisplay)}</div>` : '')}
            </td>
          </tr>

          ${!isCodVote ? `
          <!-- 4-STEP TRACKER -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 32px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="25%" style="vertical-align: middle; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
                      <tr>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${emptyCell}</td>
                        <td align="center" width="14" style="vertical-align: middle; padding: 0;">
                          <table cellpadding="0" cellspacing="0" border="0" width="14" height="14">
                            <tr><td bgcolor="#008C01" style="width: 14px; height: 14px; background-color: #008C01; border-radius: 50%; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                          </table>
                        </td>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                      </tr>
                    </table>
                  </td>
                  <td width="25%" style="vertical-align: middle; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
                      <tr>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                        <td align="center" width="14" style="vertical-align: middle; padding: 0;">
                          <table cellpadding="0" cellspacing="0" border="0" width="14" height="14">
                            <tr><td bgcolor="#e5e5e5" style="width: 14px; height: 14px; background-color: #e5e5e5; border-radius: 50%; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                          </table>
                        </td>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                      </tr>
                    </table>
                  </td>
                  <td width="25%" style="vertical-align: middle; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
                      <tr>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                        <td align="center" width="14" style="vertical-align: middle; padding: 0;">
                          <table cellpadding="0" cellspacing="0" border="0" width="14" height="14">
                            <tr><td bgcolor="#e5e5e5" style="width: 14px; height: 14px; background-color: #e5e5e5; border-radius: 50%; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                          </table>
                        </td>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                      </tr>
                    </table>
                  </td>
                  <td width="25%" style="vertical-align: middle; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 14px;">
                      <tr>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${lineCell}</td>
                        <td align="center" width="14" style="vertical-align: middle; padding: 0;">
                          <table cellpadding="0" cellspacing="0" border="0" width="14" height="14">
                            <tr><td bgcolor="#e5e5e5" style="width: 14px; height: 14px; background-color: #e5e5e5; border-radius: 50%; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                          </table>
                        </td>
                        <td width="50%" style="vertical-align: middle; padding: 0;">${emptyCell}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td width="25%" align="center" style="padding-top: 8px; vertical-align: top;">
                    <div style="font-size: 11.5px; font-weight: 600; color: #111111; line-height: 1.2;">Order Placed</div>
                    <div style="font-size: 10px; color: #707072; margin-top: 2px;">Confirmed</div>
                  </td>
                  <td width="25%" align="center" style="padding-top: 8px; vertical-align: top;">
                    <div style="font-size: 11.5px; font-weight: 600; color: #111111; line-height: 1.2;">Preparing</div>
                    <div style="font-size: 10px; color: #707072; margin-top: 2px;">Quality Check</div>
                  </td>
                  <td width="25%" align="center" style="padding-top: 8px; vertical-align: top;">
                    <div style="font-size: 11.5px; font-weight: 600; color: #111111; line-height: 1.2;">Dispatched</div>
                    <div style="font-size: 10px; color: #707072; margin-top: 2px;">In Transit</div>
                  </td>
                  <td width="25%" align="center" style="padding-top: 8px; vertical-align: top;">
                    <div style="font-size: 11.5px; font-weight: 600; color: #111111; line-height: 1.2;">Delivered</div>
                    <div style="font-size: 10px; color: #707072; margin-top: 2px;">To Doorstep</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ` : ''}

          <!-- LOGISTICS TRACKING -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 24px; background-color: #ffffff;">
              <div style="font-size: 16px; font-weight: 600; color: #111111; margin-bottom: 2px;">
                ${isCodVote ? 'Payment Request' : 'Logistics Tracking'}
              </div>
              <div style="font-size: 12.5px; color: #8d8d8d; margin-bottom: 14px;">
                ${isCodVote ? 'Customer clicked Vote to Make COD Available at checkout' : 'Courier: Delhivery Surface Express'}
              </div>
              ${!isCodVote ? `
              <div style="font-size: 11.5px; color: #111111; margin-bottom: 3px;">
                Courier AWB Number
              </div>
              ${isAwbAssigned ? `
              <div style="font-size: 15px; font-weight: 600; margin-top: 2px;">
                <a href="https://www.delhivery.com/track/package/${escapeHtml(awbCode)}" target="_blank" rel="noopener noreferrer" style="color: #111111; text-decoration: underline; font-weight: 600;">
                  ${escapeHtml(awbCode)}
                </a>
              </div>` : `
              <div style="font-size: 13px; color: #707072;">
                Assigned upon dispatch
              </div>`}` : ''}
              ${showAdmin && (customerPhone || customerEmail || addrStr) ? `
              <div style="${isCodVote ? '' : 'margin-top: 16px; padding-top: 14px; border-top: 1px solid #f0f0f0; '}font-size: 13px; line-height: 1.6; color: #333333;">
                <div style="font-size: 11px; font-weight: 600; color: #707072; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px;">Customer & Shipping</div>
                ${customerPhone ? `<div>Phone: <strong>${customerPhone}</strong></div>` : ''}
                ${customerEmail ? `<div>Email: ${customerEmail}</div>` : ''}
                ${addrStr ? `<div>Address: ${addrStr}</div>` : ''}
              </div>` : ''}
            </td>
          </tr>

          <!-- ITEMS COUNT HEADING -->
          <tr>
            <td bgcolor="#ffffff" style="padding-bottom: 16px; background-color: #ffffff;">
              <div style="font-size: 20px; font-weight: 600; color: #111111;">
                ${items.length} ${isPreOrderOrder ? (items.length === 1 ? 'pre-order item' : 'pre-order items') : (items.length === 1 ? 'item' : 'items')}
              </div>
            </td>
          </tr>

          <!-- PRODUCT CARDS -->
          ${itemsHtmlArray.join('')}

          <!-- BILL BREAKDOWN -->
          <tr>
            <td bgcolor="#ffffff" style="border-top: 1px solid #e5e5e5; padding-top: 18px; padding-bottom: 12px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${billItemsHtmlArray.join('')}
                <tr>
                  <td style="font-size: 14.5px; color: #111111; padding-bottom: 12px;">Sub Total</td>
                  <td align="right" style="font-size: 14.5px; font-weight: 600; color: #111111; padding-bottom: 12px;">₹ ${total.toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                  <td style="font-size: 14.5px; color: #111111; padding-bottom: 12px;">Shipping Charges</td>
                  <td align="right" style="font-size: 14.5px; font-weight: 600; color: #0d8240; padding-bottom: 12px;">Free</td>
                </tr>
                ${isPartialCod ? `
                <tr>
                  <td style="font-size: 14.5px; font-weight: 600; color: #008a00; padding-bottom: 14px;">Total Paid</td>
                  <td align="right" style="font-size: 14.5px; font-weight: 700; color: #008a00; padding-bottom: 14px;">₹ ${advancePaid.toLocaleString('en-IN')}</td>
                </tr>
                ` : ''}
              </table>
            </td>
          </tr>

          <!-- REMAINING / TOTAL -->
          <tr>
            <td bgcolor="#ffffff" style="border-top: 1px solid #e5e5e5; padding-top: 16px; padding-bottom: 32px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-size: 17px; font-weight: 600; color: #111111;">
                    ${isCodVote ? 'Cart Total (Wants COD)' : (isPartialCod ? 'Remaining' : 'Total Paid')}
                  </td>
                  <td align="right" style="font-size: 18px; font-weight: 700; color: #111111;">
                    ₹ ${(isPartialCod ? balanceDue : total).toLocaleString('en-IN')}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td bgcolor="#ffffff" style="border-top: 1px solid #f0f0f0; padding-top: 24px; text-align: center; color: #888888; font-size: 12px;">
              ${isCodVote ? `
              <p style="margin: 0 0 6px; color: #111111; font-weight: 600; font-size: 13px;">This was the ${formatOrdinal(stats.orderCount)} COD vote today</p>
              <p style="margin: 0 0 4px; color: #555555;">Today's Requested COD Cart Value: <strong style="color: #111111;">₹ ${stats.revenue.toLocaleString('en-IN')}</strong></p>
              <p style="margin: 0 0 14px; color: #555555;">Total All-Time COD Votes: <strong style="color: #111111;">${Number(dailyStats?.totalVotesAllTime || stats.orderCount)}</strong></p>
              ` : (showAdmin ? `
              <p style="margin: 0 0 6px; color: #111111; font-weight: 600; font-size: 13px;">This was the ${formatOrdinal(stats.orderCount)} order of today</p>
              <p style="margin: 0 0 4px; color: #555555;">Today's Online Revenue: <strong style="color: #111111;">₹ ${stats.revenue.toLocaleString('en-IN')}</strong></p>
              <p style="margin: 0 0 14px; color: #555555;">Total Items Ordered Today: <strong style="color: #111111;">${stats.itemsSold}</strong></p>
              <a href="${manageUrl}" style="display: inline-block; background: #111111; color: #ffffff; text-decoration: none; padding: 9px 18px; border-radius: 999px; font-size: 12px; font-weight: 600;">View Order in Manage</a>
              ` : `
              <p style="margin: 0 0 6px;">Need help with your order? Reach our team at support@aesthetxways.com or +91 7033769997.</p>
              <p style="margin: 0;">Aesthetx Ways • Patna, Bihar, India</p>
              `)}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return {
    subject: isCodVote
      ? `${rawCustomerName} wants COD (#${orderId}) — ₹ ${total.toLocaleString('en-IN')}`
      : (showAdmin
        ? `New ${isPreOrderOrder ? 'Pre-Order' : 'Order'} #${orderId} from ${rawCustomerName} — ₹ ${total.toLocaleString('en-IN')}`
        : `${isPreOrderOrder ? 'Pre-Order Confirmed' : 'Order Confirmed'}: #${orderId} — Aesthetx Ways`),
    html,
    orderId,
  };
}

/**
 * Send Pixel-to-Pixel Order Confirmation Email (Copied directly from Sonu structure)
 */
export async function sendOrderConfirmationEmail(order) {
  if (!order) return null;

  const customer = order.customer || order.customerDetails || {};
  const to = customer.email || order.shippingAddress?.email || order.email;
  if (!to || isReservedTestEmail(to)) {
    console.log(`[Email Service] Skipped sending to test or empty email: ${to}`);
    return null;
  }

  const built = buildOrderEmailTemplate(order, { isAdmin: false });
  if (!built) return null;

  const from = process.env.EMAIL_FROM || '"Aesthetx Ways" <support@sonushoe.in>';

  const mailOptions = {
    from,
    to,
    subject: built.subject,
    html: built.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Sent order confirmation for #${built.orderId} to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId, to };
  } catch (err) {
    console.error('[Email Service] Failed to send order confirmation email:', err);
    return { success: false, error: err.message };
  }
}

const DEFAULT_ADMIN_EMAILS = ['thilak8797@gmail.com', 'aesthetxways07@gmail.com'];

export function getAdminNotificationRecipients() {
  const envRaw = process.env.ADMIN_EMAIL || process.env.ADMIN_EMAILS || '';
  const list = envRaw
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_ADMIN_EMAILS;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Build & Send Admin Alert Email for Every New Online Order or COD Vote (mirrors Customer Order template)
 */
export function buildAdminOrderNotificationEmail(order, dailyStats = null) {
  return buildOrderEmailTemplate(order, { isAdmin: true, dailyStats });
}

async function sendAdminEmailBuilt(built, label, logId) {
  if (!built) return null;

  const recipients = getAdminNotificationRecipients();
  const from = process.env.EMAIL_FROM || '"Aesthetx Ways" <support@sonushoe.in>';
  const mailOptions = {
    from,
    to: recipients.join(', '),
    subject: built.subject,
    html: built.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Sent ${label} #${logId || built.orderId} to ${recipients.join(', ')}: ${info.messageId}`);
    return { success: true, messageId: info.messageId, to: recipients };
  } catch (err) {
    console.error(`[Email Service] Failed to send ${label}:`, err);
    return { success: false, error: err.message };
  }
}

export async function sendAdminOrderNotificationEmail(order, dailyStats = null) {
  const built = buildAdminOrderNotificationEmail(order, dailyStats);
  return sendAdminEmailBuilt(built, 'admin order alert', built?.orderId);
}

export function buildAdminCodVoteEmail(voteDoc, dailyStats = null) {
  return buildOrderEmailTemplate(voteDoc, { isAdmin: true, isCodVote: true, dailyStats });
}

export async function sendAdminCodVoteEmail(voteDoc, dailyStats = null) {
  const built = buildAdminCodVoteEmail(voteDoc, dailyStats);
  return sendAdminEmailBuilt(built, 'admin COD vote alert', built?.orderId);
}
