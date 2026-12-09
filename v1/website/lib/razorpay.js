/**
 * Resolves Razorpay credentials automatically based on environment:
 * - Production (`NODE_ENV === 'production'`) -> Live keys
 * - Development (`NODE_ENV !== 'production'`) -> Test keys
 * Set `RAZORPAY_MODE=live` or `RAZORPAY_MODE=test` to override explicitly.
 */
export function getRazorpayConfig() {
  const overrideMode = (process.env.RAZORPAY_MODE || '').trim().toLowerCase();
  const mode =
    overrideMode === 'live' || overrideMode === 'test'
      ? overrideMode
      : process.env.NODE_ENV === 'production'
        ? 'live'
        : 'test';

  const liveKeyId = (process.env.RAZORPAY_LIVE_KEY_ID || '').trim();
  const liveKeySecret = (process.env.RAZORPAY_LIVE_KEY_SECRET || '').trim();

  const testKeyId = (process.env.RAZORPAY_TEST_KEY_ID || '').trim();
  const testKeySecret = (process.env.RAZORPAY_TEST_KEY_SECRET || '').trim();

  const fallbackKeyId = (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ''
  ).trim();
  const fallbackKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  const keyId =
    mode === 'live'
      ? liveKeyId || fallbackKeyId
      : testKeyId || fallbackKeyId;

  const keySecret =
    mode === 'live'
      ? liveKeySecret || fallbackKeySecret
      : testKeySecret || fallbackKeySecret;

  return {
    mode,
    keyId,
    keySecret,
  };
}
