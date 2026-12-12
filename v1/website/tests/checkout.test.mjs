import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { getRazorpayConfig } from '../lib/razorpay.js';
import { isProductStockOut, normalizeStoreProduct } from '../lib/productStatus.js';
import { computeDeliveryEstimate, isFutureDeliveryEtd } from '../lib/deliveryDate.js';

// 1. Tiered Shipping & Grand Total logic
function calculateOrderTotals(cartItems) {
  if (!cartItems || cartItems.length === 0) {
    return { subtotal: 0, shippingCharge: 0, grandTotal: 0 };
  }

  const subtotal = cartItems.reduce((sum, item) => {
    const price = Number(item.priceNumber || item.price || 0);
    const qty = Math.max(1, Number(item.quantity || 1));
    return sum + (price * qty);
  }, 0);

  const shippingCharge = subtotal > 2499 ? 129 : 79;
  const grandTotal = subtotal + shippingCharge;

  return { subtotal, shippingCharge, grandTotal };
}

// 2. Razorpay Signature Verification logic
function verifyRazorpaySignature(orderId, paymentId, signature, secret) {
  if (!orderId || !paymentId || !signature || !secret) {
    return false;
  }
  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const genBuf = Buffer.from(generatedSignature, 'utf-8');
  const sigBuf = Buffer.from(signature, 'utf-8');

  return genBuf.length === sigBuf.length && crypto.timingSafeEqual(genBuf, sigBuf);
}

// 3. Constant-time Token Verification
function verifyAuthToken(clientToken, email, secret) {
  if (!clientToken || typeof clientToken !== 'string') return false;
  const expectedToken = crypto
    .createHmac('sha256', secret)
    .update(email.toLowerCase().trim())
    .digest('hex');

  const clientBuf = Buffer.from(clientToken, 'utf-8');
  const expectedBuf = Buffer.from(expectedToken, 'utf-8');

  return clientBuf.length === expectedBuf.length && crypto.timingSafeEqual(clientBuf, expectedBuf);
}

test('Shipping calculation: standard orders <= ₹2499 charge ₹79 shipping', () => {
  const items = [{ price: 1500, quantity: 1 }];
  const { subtotal, shippingCharge, grandTotal } = calculateOrderTotals(items);
  assert.equal(subtotal, 1500);
  assert.equal(shippingCharge, 79);
  assert.equal(grandTotal, 1579);
});

test('Shipping calculation: exactly ₹2499 charges ₹79 shipping', () => {
  const items = [{ price: 2499, quantity: 1 }];
  const { subtotal, shippingCharge, grandTotal } = calculateOrderTotals(items);
  assert.equal(subtotal, 2499);
  assert.equal(shippingCharge, 79);
  assert.equal(grandTotal, 2578);
});

test('Shipping calculation: orders above ₹2499 charge ₹129 shipping', () => {
  const items = [{ price: 3200, quantity: 1 }];
  const { subtotal, shippingCharge, grandTotal } = calculateOrderTotals(items);
  assert.equal(subtotal, 3200);
  assert.equal(shippingCharge, 129);
  assert.equal(grandTotal, 3329);
});

test('Shipping calculation: multi-item cart correctly accumulates quantities', () => {
  const items = [
    { price: 1000, quantity: 2 }, // 2000
    { price: 600, quantity: 1 },  // 600 -> total 2600
  ];
  const { subtotal, shippingCharge, grandTotal } = calculateOrderTotals(items);
  assert.equal(subtotal, 2600);
  assert.equal(shippingCharge, 129);
  assert.equal(grandTotal, 2729);
});

test('Razorpay verification: valid HMAC-SHA256 signature succeeds', () => {
  const secret = 'test_secret_key_123';
  const orderId = 'order_test_999';
  const paymentId = 'pay_test_888';
  const validSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(verifyRazorpaySignature(orderId, paymentId, validSignature, secret), true);
});

test('Razorpay verification: tampered signature fails', () => {
  const secret = 'test_secret_key_123';
  const orderId = 'order_test_999';
  const paymentId = 'pay_test_888';
  const fakeSignature = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

  assert.equal(verifyRazorpaySignature(orderId, paymentId, fakeSignature, secret), false);
});

test('Auth token verification: matches timing-safe hash', () => {
  const secret = 'jwt_secret_key';
  const email = 'customer@aesthetxways.com';
  const token = crypto.createHmac('sha256', secret).update(email).digest('hex');

  assert.equal(verifyAuthToken(token, email, secret), true);
  assert.equal(verifyAuthToken('invalid_token', email, secret), false);
});

test('getRazorpayConfig: uses test keys in development and live keys in production automatically', () => {
  const savedEnv = {
    NODE_ENV: process.env.NODE_ENV,
    RAZORPAY_MODE: process.env.RAZORPAY_MODE,
    RAZORPAY_LIVE_KEY_ID: process.env.RAZORPAY_LIVE_KEY_ID,
    RAZORPAY_LIVE_KEY_SECRET: process.env.RAZORPAY_LIVE_KEY_SECRET,
    RAZORPAY_TEST_KEY_ID: process.env.RAZORPAY_TEST_KEY_ID,
    RAZORPAY_TEST_KEY_SECRET: process.env.RAZORPAY_TEST_KEY_SECRET,
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  };

  try {
    delete process.env.RAZORPAY_MODE;
    process.env.RAZORPAY_LIVE_KEY_ID = 'rzp_live_ABC';
    process.env.RAZORPAY_LIVE_KEY_SECRET = 'live_secret';
    process.env.RAZORPAY_TEST_KEY_ID = 'rzp_test_XYZ';
    process.env.RAZORPAY_TEST_KEY_SECRET = 'test_secret';
    process.env.RAZORPAY_KEY_ID = 'rzp_live_ABC';
    process.env.RAZORPAY_KEY_SECRET = 'live_secret';

    process.env.NODE_ENV = 'development';
    assert.deepEqual(getRazorpayConfig(), {
      mode: 'test',
      keyId: 'rzp_test_XYZ',
      keySecret: 'test_secret',
    });

    process.env.NODE_ENV = 'production';
    assert.deepEqual(getRazorpayConfig(), {
      mode: 'live',
      keyId: 'rzp_live_ABC',
      keySecret: 'live_secret',
    });

    process.env.RAZORPAY_MODE = 'test';
    assert.deepEqual(getRazorpayConfig(), {
      mode: 'test',
      keyId: 'rzp_test_XYZ',
      keySecret: 'test_secret',
    });
  } finally {
    for (const [key, val] of Object.entries(savedEnv)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  }
});

test('isProductStockOut & normalizeStoreProduct: marks inactive/hidden or 0-stock items as Stock Out', () => {
  const inactiveHidden = normalizeStoreProduct({
    _id: '1',
    name: 'Hidden Tee',
    price: 999,
    hidden: true,
    isHidden: true,
    inStock: false,
    sizeStock: { S: 5, M: 5 },
  });
  assert.equal(inactiveHidden.inStock, false);
  assert.equal(inactiveHidden.isStockOut, true);
  assert.equal(isProductStockOut(inactiveHidden), true);

  const zeroStock = normalizeStoreProduct({
    _id: '2',
    name: 'Sold Out Jeans',
    price: '₹1,299',
    hidden: false,
    sizeStock: { S: 0, M: 0 },
  });
  assert.equal(zeroStock.price, 1299);
  assert.equal(zeroStock.inStock, false);
  assert.equal(isProductStockOut(zeroStock), true);

  const activeItem = normalizeStoreProduct({
    _id: '3',
    name: 'Active Hoodie',
    price: 2399,
    hidden: false,
    inStock: true,
    sizeStock: { M: 2, L: 0 },
  });
  assert.equal(activeItem.inStock, true);
  assert.equal(activeItem.isStockOut, false);
  assert.equal(isProductStockOut(activeItem), false);
});

test('deliveryDate: adds 2 handling days to courier TAT and rejects past saved ETD dates', () => {
  const dec13 = new Date('2026-12-13T10:00:00+05:30');
  const est = computeDeliveryEstimate({
    courierDays: 4,
    expectedDeliveryYmd: '2026-12-19',
    now: dec13,
  });
  assert.equal(est.dispatchYmd, '2026-12-15');
  assert.equal(est.estimatedYmd, '2026-12-19');
  assert.equal(est.formattedDate, 'Dec 19, 2026');
  assert.equal(est.totalDays, 6);

  const fallbackEst = computeDeliveryEstimate({ courierDays: 3, now: dec13 });
  assert.equal(fallbackEst.estimatedYmd, '2026-12-18');
  assert.equal(fallbackEst.formattedDate, 'Dec 18, 2026');

  assert.equal(isFutureDeliveryEtd('Oct 24, 2026', dec13), false);
  assert.equal(isFutureDeliveryEtd('3-5 business days', dec13), false);
  assert.equal(isFutureDeliveryEtd('Dec 19, 2026', dec13), true);
});
