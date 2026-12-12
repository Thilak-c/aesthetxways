export const HANDLING_DAYS = 2;
export const DEFAULT_COURIER_DAYS = 4;
export const PRE_ORDER_DELIVERY_LABEL = 'Next 4 days after stock arrives';

/**
 * Returns today's YYYY-MM-DD calendar date in IST (Asia/Kolkata).
 */
export function getTodayIstYmd(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

/**
 * Adds whole days to a YYYY-MM-DD date string safely in UTC.
 */
export function addDaysToYmd(ymd, days) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + Number(days || 0)));
  return dt.toISOString().slice(0, 10);
}

/**
 * Formats a YYYY-MM-DD string as "Dec 19, 2026".
 */
export function formatYmdForDisplay(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Combines courier transit days with our 2 handling days from today's IST date.
 * If Delhivery returns expected_delivery_date (after our +2d pickup date), prefers it when valid.
 */
export function computeDeliveryEstimate({
  courierDays = DEFAULT_COURIER_DAYS,
  expectedDeliveryYmd = '',
  handlingDays = HANDLING_DAYS,
  now = new Date(),
} = {}) {
  const todayYmd = getTodayIstYmd(now);
  const dispatchYmd = addDaysToYmd(todayYmd, handlingDays);
  const safeCourierDays = Math.max(1, Number(courierDays) || DEFAULT_COURIER_DAYS);
  const minYmd = addDaysToYmd(dispatchYmd, safeCourierDays);

  let estimatedYmd = minYmd;
  if (typeof expectedDeliveryYmd === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(expectedDeliveryYmd)) {
    if (expectedDeliveryYmd >= addDaysToYmd(dispatchYmd, 1)) {
      estimatedYmd = expectedDeliveryYmd;
    }
  }

  return {
    dispatchYmd,
    estimatedYmd,
    formattedDate: formatYmdForDisplay(estimatedYmd),
    courierDays: safeCourierDays,
    handlingDays,
    totalDays: safeCourierDays + handlingDays,
  };
}

/**
 * Returns a dynamic fallback delivery date ("Dec 19, 2026") from today.
 */
export function getFallbackDeliveryDate(totalDays = DEFAULT_COURIER_DAYS + HANDLING_DAYS, now = new Date()) {
  const todayYmd = getTodayIstYmd(now);
  return formatYmdForDisplay(addDaysToYmd(todayYmd, totalDays));
}

/**
 * Rejects stale/past saved delivery dates (e.g. "Oct 24, 2026") or static day-range placeholders.
 */
export function isFutureDeliveryEtd(etd, now = new Date()) {
  if (!etd || typeof etd !== 'string') return false;
  if (/^\d+\s*-\s*\d+/i.test(etd.trim()) || /business days/i.test(etd)) return false;
  const parsed = Date.parse(etd);
  if (Number.isNaN(parsed)) return false;
  const parsedYmd = new Date(parsed).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return parsedYmd >= getTodayIstYmd(now);
}
