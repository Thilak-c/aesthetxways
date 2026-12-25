'use client';

import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  ChevronDown,
  RefreshCw,
  Plus,
  Calendar,
  Filter,
  Download,
  Layers,
  ShoppingCart,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowDown,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Printer,
  Truck,
  Box,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Check,
  User,
  CreditCard,
  FileText,
  Package,
  Save,
  Trash2,
  RotateCcw,
  AlertCircle,
  Upload,
  IndianRupee,
} from 'lucide-react';

// --- SIGNATURE ANIMATED FLOATING FORM SYSTEM (MATCHING PRODUCT ADD FORM) ---
function FloatingInput({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  min,
  max,
  prefix,
  helper,
  disabled = false,
  className = '',
  compact = true,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const hasValue = value !== '' && value !== null && value !== undefined;
  const isFloating = isFocused || hasValue;

  return (
    <div className={`w-full ${className}`}>
      <div
        onClick={() => !disabled && inputRef.current?.focus()}
        className={`relative w-full ${compact ? 'h-[38px] sm:h-[44px] px-2.5 sm:px-3.5 rounded-[7px] sm:rounded-[8px]' : 'h-[44px] sm:h-[50px] px-3 sm:px-4 rounded-[8px]'
          } border transition-all duration-200 cursor-text bg-white flex items-center ${isFocused ? 'border-[#111111] ring-1 ring-[#111111]/10' : 'border-neutral-300 sm:border-[#8d8d8d]'
          } ${disabled ? 'bg-neutral-50/70 cursor-not-allowed opacity-75' : ''}`}
      >
        <span
          className={`absolute transition-all duration-200 ease-out pointer-events-none select-none truncate max-w-[calc(100%-12px)] ${isFloating
            ? `-top-[7px] left-2 sm:left-2.5 px-1 sm:px-1.5 bg-white leading-none z-10 text-[10px] sm:text-[11px] text-[#111111] font-medium`
            : `top-1/2 -translate-y-1/2 left-2.5 sm:left-3.5 text-[12px] sm:text-[13px] text-[#707072]`
            }`}
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        >
          {label}
          {required ? '*' : ''}
        </span>

        <div className="flex items-center w-full min-w-0">
          {prefix && (
            <span
              className={`text-[12px] sm:text-[13px] text-neutral-500 font-semibold select-none pr-1 shrink-0 ${isFloating ? 'opacity-100' : 'opacity-0'
                } transition-opacity duration-150`}
              style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
            >
              {prefix}
            </span>
          )}
          <input
            ref={inputRef}
            type={type}
            disabled={disabled}
            required={required}
            min={min}
            max={max}
            value={value ?? ''}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full bg-transparent text-[12.5px] sm:text-[13.5px] text-[#111111] font-medium outline-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
          />
        </div>
      </div>
      {helper && (
        <p
          className="text-[11px] text-[#707072] mt-1 px-1"
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        >
          {helper}
        </p>
      )}
    </div>
  );
}

function FloatingSelect({
  label,
  value,
  options = [],
  onSelect,
  required = false,
  className = '',
  compact = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isFloating = isOpen || Boolean(value);

  const selectedOpt = options.find((opt) =>
    typeof opt === 'string' ? opt === value : (opt.value || opt.id) === value
  );
  const displayLabel =
    typeof selectedOpt === 'string'
      ? selectedOpt
      : selectedOpt?.label || selectedOpt?.name || value || '';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`relative w-full ${compact ? 'h-[38px] sm:h-[44px] px-2.5 sm:px-3.5 rounded-[7px] sm:rounded-[8px]' : 'h-[44px] sm:h-[50px] px-3 sm:px-4 rounded-[8px]'
          } border transition-all duration-200 cursor-pointer bg-white flex items-center justify-between ${isOpen ? 'border-[#111111] ring-1 ring-[#111111]/10' : 'border-neutral-300 sm:border-[#8d8d8d]'
          }`}
      >
        <span
          className={`absolute transition-all duration-200 ease-out pointer-events-none select-none truncate max-w-[calc(100%-20px)] ${isFloating
            ? `-top-[7px] left-2 sm:left-2.5 px-1 sm:px-1.5 bg-white leading-none z-10 text-[10px] sm:text-[11px] text-[#111111] font-medium`
            : `top-1/2 -translate-y-1/2 left-2.5 sm:left-3.5 text-[12px] sm:text-[13px] text-[#707072]`
            }`}
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        >
          {label}
          {required ? '*' : ''}
        </span>

        <span
          className={`text-[12px] sm:text-[13.5px] text-[#111111] font-medium truncate mr-2 ${value ? 'opacity-100' : 'opacity-0'
            }`}
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        >
          {displayLabel || 'Select'}
        </span>

        <svg
          className={`w-3.5 h-3.5 text-[#111111] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''
            }`}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M7 10l5 5 5-5z" />
        </svg>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#e5e5e5] rounded-[10px] shadow-xl py-1 z-50 max-h-56 overflow-y-auto">
          {options.map((opt, i) => {
            const optVal =
              typeof opt === 'string'
                ? opt
                : opt.value !== undefined
                  ? opt.value
                  : opt.id || opt.name;
            const optLabel =
              typeof opt === 'string'
                ? opt
                : opt.label || opt.name || opt.title || optVal;
            const isSelected = value === optVal;
            return (
              <div
                key={i}
                onClick={() => {
                  onSelect(optVal);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-[13px] transition-colors cursor-pointer select-none ${isSelected
                  ? '  text-[#111111] font-semibold'
                  : 'text-[#222222] hover:bg-[#fafafa]'
                  }`}
                style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
              >
                <span className="truncate flex-1 mr-2">{optLabel}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#111111] shrink-0" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FloatingTextarea({
  label,
  value,
  onChange,
  rows = 2,
  required = false,
  className = '',
}) {
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);

  const hasValue = value !== '' && value !== null && value !== undefined;
  const isFloating = isFocused || hasValue;

  return (
    <div className={`w-full ${className}`}>
      <div
        onClick={() => textareaRef.current?.focus()}
        className={`relative w-full rounded-[7px] sm:rounded-[8px] border p-2.5 sm:p-3 pt-3 sm:pt-3.5 transition-all duration-200 cursor-text bg-white ${isFocused ? 'border-[#111111] ring-1 ring-[#111111]/10' : 'border-neutral-300 sm:border-[#8d8d8d]'
          }`}
      >
        <span
          className={`absolute transition-all duration-200 ease-out pointer-events-none select-none ${isFloating
            ? '-top-[7px] left-2 sm:left-2.5 px-1 sm:px-1.5 bg-white text-[10px] sm:text-[11px] text-[#111111] font-medium leading-none z-10'
            : 'top-3 left-2.5 sm:left-3.5 text-[12px] sm:text-[13px] text-[#707072]'
            }`}
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        >
          {label}
          {required ? '*' : ''}
        </span>

        <textarea
          ref={textareaRef}
          rows={rows}
          required={required}
          value={value ?? ''}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full bg-transparent text-[12.5px] sm:text-[13.5px] text-[#111111] font-medium outline-none p-0 resize-none leading-relaxed mt-0.5"
          style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
        />
      </div>
    </div>
  );
}

function AddressScorePieChart({ score, category, risk, address }) {
  // Score from 0 to 100: 100 is a completely valid address
  let resolvedScore = typeof score === 'number' ? (score <= 1 ? score * 100 : score) : null;

  if (resolvedScore === null && address) {
    let pts = 0;
    const house = address.houseNo || address.flat || address.building || '';
    const street = address.street || address.roadArea || address.area || address.locality || '';
    const pincode = address.pincode || address.zip || '';
    const city = address.city || address.district || '';

    if (String(house).trim().length >= 2) pts += 25;
    if (String(street).trim().length >= 3) pts += 25;
    if (/^[0-9]{6}$/.test(String(pincode).trim())) pts += 30;
    if (String(city).trim().length >= 2) pts += 20;
    resolvedScore = Math.max(20, Math.min(100, pts));
  }

  const validScore = resolvedScore !== null ? Math.round(resolvedScore) : 50;

  // Validity color coding:
  // >= 70%: Green (Valid / High Delivery Probability)
  // 40% - 69%: Amber (Moderate Probability / Needs Review)
  // < 40%: Rose / Red (Low Probability / Incomplete)
  const isValid = validScore >= 70;
  const isModerate = validScore >= 40 && validScore < 70;

  const strokeColor = isValid ? '#16a34a' : isModerate ? '#d97706' : '#e11d48';
  const tagBg = isValid
    ? 'text-emerald-800'
    : isModerate
      ? ' text-amber-800 '
      : ' text-rose-700 ';

  const radius = 6.5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (validScore / 100) * circumference;

  const probabilityLabel = isValid ? 'HIGH PROBABILITY' : isModerate ? 'MODERATE' : 'LOW PROBABILITY';

  return (
    <div
      className="relative group/score inline-flex items-center  mt-1 cursor-help select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative w-4 h-4 shrink-0 flex items-center justify-center">
        <svg className="w-4 h-4 -rotate-90" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r={radius} stroke="#e5e7eb" strokeWidth="2.75" fill="none" />
          <circle
            cx="10"
            cy="10"
            r={radius}
            stroke={strokeColor}
            strokeWidth="2.75"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>

      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded leading-none ${tagBg}`}>
        {validScore}% Valid
      </span>

    </div>
  );
}

// --- PICKUP HUBS & PRE-ORDER HELPERS (AESTHETX WAYS) ---
const PICKUP_HUBS = {
  patna: {
    id: 'patna',
    name: 'Aesthetx Ways Patna Hub',
    shortName: 'Patna Hub',
    city: 'Patna',
    pincode: '800001',
    address: 'First & Second Floor, Kankarbagh Colony More, Main Road, Patna - 800001',
  },
  gaya: {
    id: 'gaya',
    name: 'Aesthetx Ways Gaya Hub',
    shortName: 'Gaya Hub',
    city: 'Gaya',
    pincode: '823001',
    address: 'Gaya City Center Store, Swarajpuri Road, Gaya - 823001',
  },
};

function getOrderShipping(ord) {
  return ord?.delhivery?.waybill || !ord?.shiprocket?.awbCode ? (ord?.delhivery || ord?.shiprocket || {}) : (ord?.shiprocket || ord?.delhivery || {});
}

function parseDelhiveryDate(raw) {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
  const s = String(raw).trim();
  const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(s);
  const normalized = !hasTz && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) ? `${s}+05:30` : s;
  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
}

function formatScanTimestamp(raw, { withYear = false } = {}) {
  const d = parseDelhiveryDate(raw);
  if (!d) return raw ? String(raw) : '';
  const datePart = d.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  });
  const timePart = d
    .toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
    .toLowerCase();
  return withYear ? `${datePart} • ${timePart}` : `${datePart}, ${timePart}`;
}

function buildDeliveryTimeline(order, activities, stage) {
  const sortedAsc = [...(Array.isArray(activities) ? activities : [])]
    .map((act, idx) => ({ act, idx, ts: parseDelhiveryDate(act?.date)?.getTime() || 0 }))
    .sort((a, b) => (a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx))
    .map((x) => x.act);

  const buckets = {
    manifested: [],
    ready_to_ship: [],
    pickup_scheduled: [],
    in_transit: [],
    out_for_delivery: [],
    delivered: [],
  };

  let cursor = 'manifested';
  const rank = {
    manifested: 0,
    ready_to_ship: 1,
    pickup_scheduled: 2,
    in_transit: 3,
    out_for_delivery: 4,
    delivered: 5,
  };
  const advanceTo = (target) => {
    if (rank[target] > rank[cursor]) cursor = target;
  };

  for (const act of sortedAsc) {
    const text = `${act?.activity || ''} ${act?.status || ''}`.toLowerCase();
    if (text.includes('delivered to consignee') || text === 'delivered' || text.includes('paid through link')) {
      advanceTo('delivered');
    } else if (
      text.includes('out for delivery') ||
      text.includes('call placed to consignee') ||
      text.includes('consignee unavailable') ||
      text.includes('undelivered')
    ) {
      advanceTo('out_for_delivery');
    } else if (
      text.includes('origin center') ||
      text.includes('added to bag') ||
      text.includes('bag added') ||
      text.includes('vehicle departed') ||
      text.includes('trip arrived') ||
      text.includes('received at facility') ||
      text.includes('recieved at') ||
      text.includes('weight captured') ||
      text.includes('in transit') ||
      text.includes('rto')
    ) {
      advanceTo('in_transit');
    } else if (
      text.includes('pickup') ||
      text.includes('shipper') ||
      text.includes('picked up') ||
      text.includes('package details changed')
    ) {
      advanceTo('pickup_scheduled');
    } else if (text.includes('manifest')) {
      advanceTo('manifested');
    }
    buckets[cursor].push(act);
  }

  let reachedRank = Math.max(
    stage === 'delivered' ? 5 : stage === 'in_transit' ? 3 : stage === 'pickups' ? 2 : stage === 'ready_to_ship' ? 1 : 0,
    ...Object.entries(buckets)
      .filter(([, list]) => list.length > 0)
      .map(([key]) => rank[key])
  );

  const manifestTs =
    buckets.manifested[0]?.date ||
    order?.delhivery?.createdAt ||
    order?.shiprocket?.awbAssignedAt ||
    order?.createdAt;
  const readyTs =
    order?.delhivery?.awbAssignedAt ||
    order?.shiprocket?.awbAssignedAt ||
    order?.delhivery?.createdAt ||
    manifestTs;
  const pickupTs =
    buckets.pickup_scheduled[0]?.date ||
    order?.delhivery?.pickupScheduledAt ||
    order?.shiprocket?.pickupScheduledAt ||
    '';
  const transitTs = buckets.in_transit[0]?.date || '';
  const ofdTs = buckets.out_for_delivery[0]?.date || '';
  const deliveredTs =
    buckets.delivered[buckets.delivered.length - 1]?.date ||
    order?.deliveredAt ||
    '';

  const rtoLabel = stage === 'rto';
  return [
    { key: 'manifested', label: 'Order manifested', timestamp: manifestTs, scans: buckets.manifested },
    { key: 'ready_to_ship', label: 'Ready to ship', timestamp: readyTs, scans: buckets.ready_to_ship },
    { key: 'pickup_scheduled', label: 'Pickup scheduled', timestamp: pickupTs, scans: buckets.pickup_scheduled },
    { key: 'in_transit', label: rtoLabel ? 'In-transit / RTO' : 'In-transit', timestamp: transitTs, scans: buckets.in_transit },
    { key: 'out_for_delivery', label: 'Out for delivery', timestamp: ofdTs, scans: buckets.out_for_delivery },
    { key: 'delivered', label: rtoLabel ? 'Returned / Closing' : 'Delivered', timestamp: deliveredTs, scans: buckets.delivered },
  ].map((step) => ({
    ...step,
    completed: rank[step.key] <= reachedRank,
  }));
}

function getOrderWaybill(ord) {
  return ord?.delhivery?.waybill || ord?.shiprocket?.awbCode || ord?.trackingNumber || null;
}

function getOrderCourier(ord) {
  return ord?.delhivery?.courierName || ord?.shiprocket?.courierName || ord?.shiprocket?.courier || '';
}

function getOrderStatusStr(ord) {
  return String(ord?.delhivery?.status || ord?.shiprocket?.status || '').trim();
}

function getStorefrontProductUrl(item) {
  const productSlugOrId = item?.slug || item?.productId || item?.itemId || item?.id || item?._id;
  if (!productSlugOrId) return null;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const baseUrl =
    host === 'localhost' || host === '127.0.0.1'
      ? `http://${host}:6002`
      : (process.env.NEXT_PUBLIC_APP_URL || 'https://aesthetxways.com').replace(/\/+$/, '');
  return `${baseUrl}/product/${encodeURIComponent(String(productSlugOrId))}`;
}

function isOrderPreOrder(ord) {
  if (!ord || ord.preOrderReleased === true) return false;
  const raw = String(ord?.fulfillmentStatus || getOrderStatusStr(ord) || '').toLowerCase().trim();
  if (
    [
      'pickup_scheduled',
      'manifested',
      'picked_up',
      'in_transit',
      'shipped',
      'out_for_delivery',
      'delivered',
      'rto',
      'cancelled',
      'canceled',
    ].includes(raw)
  ) {
    return false;
  }
  return Boolean(raw === 'pre_order' || ord?.isPreOrder || (Array.isArray(ord?.items) && ord.items.some((it) => it.isPreOrder)));
}

function isPreOrderWaiting(ord) {
  if (ord?.preOrderReleased) return false;
  const raw = String(ord?.fulfillmentStatus || getOrderStatusStr(ord) || 'ready_to_ship').toLowerCase().trim();
  if (raw === 'pre_order') return true;
  if (!isOrderPreOrder(ord)) return false;
  return ['ready_to_ship', 'new', 'pending', 'unfulfilled', 'confirmed'].includes(raw) || !ord?.fulfillmentStatus;
}

// --- CANONICAL ORDER STAGE & PARCEL TRACKING HELPERS ---
function toLocalDateKey(val) {
  if (!val || String(val).startsWith('0000')) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getOrderStage(ord) {
  const raw = String(ord?.fulfillmentStatus || getOrderStatusStr(ord) || 'ready_to_ship').toLowerCase().trim();
  const sr = getOrderStatusStr(ord).toLowerCase();

  if (raw === 'cancelled' || raw === 'canceled' || sr === 'canceled' || sr === 'cancelled') {
    return 'cancelled';
  }
  if (
    raw === 'rto' || raw === 'return_to_origin' || raw === 'returned' ||
    sr.includes('rto') || sr.includes('return')
  ) {
    return 'rto';
  }
  if (raw === 'delivered' || sr === 'delivered' || sr.endsWith('delivered')) {
    return 'delivered';
  }
  if (
    raw === 'shipped' || raw === 'in_transit' || raw === 'out_for_delivery' ||
    sr.includes('in transit') || sr.includes('out for delivery') || sr.includes('shipped') || sr.includes('reached')
  ) {
    return 'in_transit';
  }
  if (
    raw === 'pickup_scheduled' || raw === 'manifested' || raw === 'pickup_queued' ||
    raw === 'picked_up' || raw === 'pickup exception' || raw === 'pickup_exception' ||
    sr.includes('pickup') || (sr.includes('manifest') && Boolean(ord?.delhivery?.pickupScheduledDate || ord?.shiprocket?.pickupScheduledDate))
  ) {
    return 'pickups';
  }
  if (raw === 'on_hold' || raw === 'hold') return 'on_hold';
  if (isPreOrderWaiting(ord)) return 'pre_order';
  if (raw === 'ready_to_ship') return 'ready_to_ship';
  return 'new';
}

function hasOrderException(ord) {
  const stage = getOrderStage(ord);
  if (stage === 'cancelled' || stage === 'delivered' || stage === 'rto') return false;
  const sr = getOrderStatusStr(ord).toLowerCase();
  const reason = ord?.delhivery?.pickupExceptionReason || ord?.shiprocket?.pickupExceptionReason;
  if (stage === 'pickups') {
    return sr.includes('exception') || Boolean(reason);
  }
  return sr.includes('ndr') || sr.includes('undelivered') || sr === 'failed';
}

function isOrderPickupToday(ord) {
  if (getOrderStage(ord) !== 'pickups') return false;
  const sr = getOrderStatusStr(ord).toLowerCase();
  if (sr.includes('out for pickup')) return true;
  const todayKey = toLocalDateKey(new Date());
  const schedKey = toLocalDateKey(
    ord?.delhivery?.pickupScheduledDate ||
      ord?.delhivery?.pickupDate ||
      ord?.shiprocket?.pickupScheduledDate ||
      ord?.shiprocket?.pickupDate
  );
  return Boolean(schedKey && schedKey === todayKey);
}

function isOrderOutForDeliveryToday(ord) {
  if (getOrderStage(ord) !== 'in_transit') return false;
  const sr = getOrderStatusStr(ord).toLowerCase();
  if (sr.includes('out for delivery')) return true;
  const todayKey = toLocalDateKey(new Date());
  const eddKey = toLocalDateKey(ord?.delhivery?.edd || ord?.shiprocket?.edd);
  return Boolean(eddKey && eddKey === todayKey);
}

function formatScheduleDateLabel(rawDate) {
  const key = toLocalDateKey(rawDate);
  if (!key) return 'Awaiting pickup slot';
  const todayKey = toLocalDateKey(new Date());
  const tomorrowKey = toLocalDateKey(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const d = new Date(rawDate);
  const shortStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  if (key === todayKey) return `Today, ${shortStr}`;
  if (key === tomorrowKey) return `Tomorrow, ${shortStr}`;
  return `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

function getOrderPackageInfo(ord, logisticsSettings) {
  const totalUnits = (ord?.items || []).reduce((s, it) => s + (Number(it.quantity) || 1), 0) || 1;
  const singleL = Number(logisticsSettings?.singleLength) || 22;
  const singleB = Number(logisticsSettings?.singleBreadth) || 16;
  const singleH = Number(logisticsSettings?.singleHeight) || 3;
  const singleW = Number(logisticsSettings?.singleWeight) || 0.28;
  const doubleL = Number(logisticsSettings?.doubleLength) || 24;
  const doubleB = Number(logisticsSettings?.doubleBreadth) || 18;
  const doubleH = Number(logisticsSettings?.doubleHeight) || 5;
  const doubleW = Number(logisticsSettings?.doubleWeight) || 0.55;
  const addH = Number(logisticsSettings?.additionalHeightPerUnit) || 3;
  const addW = Number(logisticsSettings?.additionalWeightPerUnit) || 0.28;

  let length = singleL;
  let breadth = singleB;
  let height = singleH;
  let deadWeight = singleW;
  if (totalUnits === 2) {
    length = doubleL; breadth = doubleB; height = doubleH; deadWeight = doubleW;
  } else if (totalUnits > 2) {
    length = doubleL; breadth = doubleB;
    height = doubleH + (totalUnits - 2) * addH;
    deadWeight = doubleW + (totalUnits - 2) * addW;
  }
  const volWeight = Number(((length * breadth * height) / 5000).toFixed(2));
  const chargeWeight = Number(Math.max(deadWeight, volWeight).toFixed(2));
  return {
    deadWeight: Number(deadWeight.toFixed(2)),
    volWeight,
    chargeWeight,
    dimsLabel: `${length} × ${breadth} × ${height} cm`,
  };
}

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [activeTab, setActiveTab] = useState('ready_to_ship'); // 'new' | 'ready_to_ship' | 'pre_order' | 'on_hold' | 'pickups' | 'in_transit' | 'delivered' | 'rto' | 'all'
  const [quickFilter, setQuickFilter] = useState(null); // null | 'to_dispatch' | 'pickup_today' | 'delivery_today' | 'attention'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [unmaskedPhones, setUnmaskedPhones] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [recheckingPayment, setRecheckingPayment] = useState(false);
  const [paymentDiffData, setPaymentDiffData] = useState(null);
  const [showPaymentDiff, setShowPaymentDiff] = useState(false);
  const [copiedPaymentId, setCopiedPaymentId] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);
  const searchTimeoutRef = useRef(null);
  const [logisticsSettings, setLogisticsSettings] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [selectedCatalogProduct, setSelectedCatalogProduct] = useState(null);
  const [productPickerSearch, setProductPickerSearch] = useState('');
  const [newProductSize, setNewProductSize] = useState('M');
  const [newProductQty, setNewProductQty] = useState(1);
  const [showCodPayoutsModal, setShowCodPayoutsModal] = useState(false);
  const [codUploadLoading, setCodUploadLoading] = useState(false);
  const [editingUtrOrderId, setEditingUtrOrderId] = useState(null);
  const [utrForm, setUtrForm] = useState({ utr: '', remittanceNumber: '', remittanceDate: '', remittedAmount: '' });
  const [savingUtr, setSavingUtr] = useState(false);
  const codCsvInputRef = useRef(null);
  const [sellerSettings, setSellerSettings] = useState({
    companyName: 'Aesthetx Ways',
    addressLine1: 'Kankarbagh Colony More, Ghrounda',
    addressLine2: 'opp. Pillar 42',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    stateCode: '10',
    country: 'India',
    phone: '7033769997',
    email: 'support@aesthetxways.com',
    gstin: '',
    signatureTitle: 'Authorized Signature for Aesthetx Ways',
    reverseCharge: 'No',
  });

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.seller) setSellerSettings((prev) => ({ ...prev, ...data.seller }));
        if (data?.delhivery || data?.shiprocket) setLogisticsSettings(data.delhivery || data.shiprocket);
      })
      .catch((err) => console.warn('Could not load settings:', err));

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products && data.products.length > 0) {
          setCatalogProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const formatAddressLines = (addr, fullAddress) => {
    if (typeof addr === 'object' && addr !== null) {
      const lines = [];
      const line1 = [addr.houseNo, addr.street, addr.landmark].filter(Boolean).join(', ');
      if (line1) lines.push(line1);

      const line2 = [addr.area || addr.colony || addr.locality, addr.city, addr.state].filter(Boolean).join(', ');
      if (line2 && line2 !== line1) lines.push(line2);

      const line3 = [addr.city, addr.state].filter(Boolean).join(', ');
      if (line3 && !lines.includes(line3)) lines.push(line3);

      const pin = [addr.pincode, addr.country || 'India'].filter(Boolean).join(', ');
      if (pin) lines.push(pin);

      if (lines.length > 0) return lines;
    }

    const str = typeof addr === 'string' ? addr : fullAddress;
    if (!str) return ['Patna, Bihar', '800013, India'];

    const parts = str.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 2) return [str];

    const lines = [];
    let current = [];
    for (let i = 0; i < parts.length; i++) {
      current.push(parts[i]);
      if (current.join(', ').length >= 26 || i === parts.length - 1) {
        lines.push(current.join(', '));
        current = [];
      }
    }
    return lines;
  };

  const isCodOrder = (ord) => {
    const m = String(ord?.payment?.method || ord?.paymentMethod || '').toLowerCase();
    return m === 'partial_cod' || m === 'cod' || m === 'full_cod';
  };

  const getOrderCodAmount = (ord) => {
    const ship = getOrderShipping(ord);
    return Number(
      ord?.payment?.balanceDue ??
      ord?.payment?.codBalance ??
      ship?.remittedAmount ??
      ship?.remittance?.codAmount ??
      ord?.totalAmount ??
      0
    );
  };

  const getRemittanceInfo = (ord) => {
    if (!ord) {
      return {
        isRemitted: false,
        label: 'Expected Transfer (48h):',
        value: '—',
        dateText: null,
        utr: '',
        remittanceNumber: '',
        deliveredDate: null,
        expectedDate: null,
      };
    }

    const ship = getOrderShipping(ord);
    const utr = ship?.remittanceUtr || ship?.remittance?.remittanceUtr || '';
    const remittanceNumber = ship?.remittanceNumber || ship?.remittance?.remittanceNumber || '';
    const remDate = ship?.remittanceDate || ship?.remittance?.remittanceDate;

    let delDate = null;
    const rawDel = ship?.deliveredDate || ord.deliveredAt || ship?.remittance?.deliveredDate;
    if (rawDel) {
      if (typeof rawDel === 'string') {
        const dmyMatch = rawDel.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
        if (dmyMatch) {
          const [, d, m, y] = dmyMatch;
          delDate = new Date(Number(y), Number(m) - 1, Number(d));
        } else {
          const d = new Date(rawDel);
          if (!isNaN(d.getTime())) delDate = d;
        }
      } else if (rawDel instanceof Date) {
        delDate = rawDel;
      }
    }

    if (!delDate && ship?.activities?.length) {
      const delActivity = ship.activities.find((a) => String(a.status || a.activity || '').toLowerCase().includes('delivered'));
      if (delActivity?.date) {
        const d = new Date(delActivity.date);
        if (!isNaN(d.getTime())) delDate = d;
      }
    }

    if (!delDate) {
      delDate = ord.updatedAt ? new Date(ord.updatedAt) : new Date();
    }

    const expectedDate = new Date(delDate.getTime() + 48 * 60 * 60 * 1000);
    const fmt = (d) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    if (utr) {
      return {
        isRemitted: true,
        label: 'Bank Transaction ID:',
        value: `UTR: ${utr}`,
        utr,
        remittanceNumber,
        dateText: remDate ? fmt(new Date(remDate)) : null,
        deliveredDate: delDate,
        expectedDate,
      };
    }

    return {
      isRemitted: false,
      label: 'Expected Transfer (48h):',
      value: `By ${fmt(expectedDate)}`,
      utr: '',
      remittanceNumber,
      dateText: null,
      deliveredDate: delDate,
      expectedDate,
    };
  };

  const handleUploadRemittanceCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCodUploadLoading(true);
      const csvText = await file.text();
      const res = await fetch('/api/orders/remittance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Updated ${data.updatedCount} COD orders (${data.unmatchedCount || 0} unmatched)`);
        await fetchOrders();
      } else {
        alert(data.error || 'Failed to import remittance CSV');
      }
    } catch (err) {
      console.error('Remittance CSV upload error:', err);
      alert('Failed to read or upload remittance CSV');
    } finally {
      setCodUploadLoading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSaveManualUtr = async (orderId, defaultAmount = '') => {
    if (!utrForm.utr.trim()) {
      alert('Please enter the Bank Transaction ID (UTR) or Remittance Number.');
      return;
    }
    try {
      setSavingUtr(true);
      const res = await fetch('/api/orders/remittance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          utr: utrForm.utr.trim(),
          remittanceNumber: utrForm.remittanceNumber.trim(),
          remittanceDate: utrForm.remittanceDate || new Date().toISOString().slice(0, 10),
          remittedAmount: utrForm.remittedAmount || defaultAmount,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Recorded COD UTR for #${orderId}`);
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
        if (selectedOrder?.orderId === orderId) {
          setSelectedOrder(data.order);
        }
        setEditingUtrOrderId(null);
      } else {
        alert(data.error || 'Failed to save UTR');
      }
    } catch (err) {
      console.error('Save UTR error:', err);
      alert('Network error while saving UTR');
    } finally {
      setSavingUtr(false);
    }
  };

  useEffect(() => {
    const handleWindowClick = () => setOpenDropdownId(null);
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, []);

  const fetchOrders = async (overrideQuery = null) => {
    try {
      setLoading(true);
      const url = new URL('/api/orders', window.location.origin);
      const q = overrideQuery !== null ? overrideQuery : searchQuery;
      if (q && q.trim()) url.searchParams.set('q', q.trim());

      const res = await fetch(url.toString());
      if (res.ok) {
        const json = await res.json();
        const fetched = json.orders || [];
        setOrders(fetched);
        if (initialId) {
          const match = fetched.find((o) => o.orderId === initialId);
          if (match) setSelectedOrder(match);
        } else if (selectedOrder) {
          const refreshed = fetched.find((o) => o.orderId === selectedOrder.orderId);
          if (refreshed) setSelectedOrder(refreshed);
        }
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const syncDelhivery = async (silent = false) => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/orders/sync', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setLastSyncedAt(new Date());
        if (data.syncedCount > 0) {
          if (!silent) {
            showToast(
              data.recoveredCount > 0
                ? `✓ Synced ${data.syncedCount} orders (recovered ${data.recoveredCount} paid order${data.recoveredCount > 1 ? 's' : ''})`
                : `✓ Synced ${data.syncedCount} shipments with Delhivery`
            );
          }
          fetchOrders();
        }
      }
    } catch (e) {
      console.warn('Delhivery auto-sync error:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    syncDelhivery(false);
    const interval = setInterval(() => {
      syncDelhivery(true);
    }, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Real-time automatic search 0.5s (500ms) after user stops typing
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      fetchOrders(searchQuery);
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setCurrentPage(1);
    fetchOrders(searchQuery);
  };

  const togglePhoneMask = (orderId, e) => {
    e.stopPropagation();
    setUnmaskedPhones((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const toggleSelectAll = () => {
    if (selectedOrders.length === paginatedOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(paginatedOrders.map((o) => o.orderId));
    }
  };

  const toggleSelectRow = (orderId, e) => {
    e.stopPropagation();
    setSelectedOrders((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  // 1-Click Dispatch: Create SR Order + Cheapest Surface AWB + Pickup + Label + Manifest
  const handleShipNow = async (orderId, e) => {
    if (e) e.stopPropagation();
    try {
      setActionLoading(orderId);
      const res = await fetch(`/api/orders/${orderId}/dispatch`, {
        method: 'POST',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(`✓ ${data.message || `Dispatched! AWB: ${data.awbCode}`}`);
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? data.order : o))
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder(data.order);
        }
      } else {
        alert(data.error || 'Failed to dispatch order');
      }
    } catch (err) {
      console.error('1-Click Dispatch error:', err);
      alert('Network error while dispatching order');
    } finally {
      setActionLoading(null);
    }
  };

  // Step 2: Request Pickup (Delhivery Live Production)
  const handleRequestPickup = async (orderId, e) => {
    if (e) e.stopPropagation();
    try {
      setActionLoading(orderId);
      const res = await fetch(`/api/orders/${orderId}/request-pickup`, {
        method: 'POST',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(`✓ Courier pickup scheduled! Token: ${data.pickupToken}`);
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? data.order : o))
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder(data.order);
        }
      } else {
        alert(data.error || 'Failed to schedule pickup');
      }
    } catch (err) {
      console.error('Request pickup error:', err);
      alert('Network error while requesting pickup');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSwitchPickupHub = async (orderId, hubKey, e) => {
    if (e) e.stopPropagation();
    const targetHub = PICKUP_HUBS[hubKey] || PICKUP_HUBS.patna;
    try {
      setActionLoading(`hub_${orderId}`);
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          pickupLocation: targetHub.id,
          pickupAddress: targetHub,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Switched pickup location to ${targetHub.name}`);
        setOrders((prev) =>
          prev.map((ord) =>
            ord.orderId === orderId
              ? { ...ord, pickupLocation: targetHub.id, pickupAddress: targetHub }
              : ord
          )
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder((prev) => ({
            ...prev,
            pickupLocation: targetHub.id,
            pickupAddress: targetHub,
          }));
        }
      } else {
        alert(data.error || 'Failed to switch pickup location');
      }
    } catch (err) {
      console.error('Switch pickup hub error:', err);
      alert('Network error while switching pickup hub');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReleasePreOrder = async (orderId, e) => {
    if (e) e.stopPropagation();
    try {
      setActionLoading(orderId);
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          preOrderReleased: true,
          fulfillmentStatus: 'ready_to_ship',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Pre-order #${orderId} moved to Ready to Ship!`);
        setOrders((prev) =>
          prev.map((o) =>
            o.orderId === orderId
              ? { ...o, ...(data.order || {}), isPreOrder: o.isPreOrder || data.order?.isPreOrder, preOrderReleased: true, fulfillmentStatus: 'ready_to_ship' }
              : o
          )
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder((prev) => ({
            ...prev,
            ...(data.order || {}),
            preOrderReleased: true,
            fulfillmentStatus: 'ready_to_ship',
          }));
        }
      } else {
        alert(data.error || 'Failed to release pre-order to Ready to Ship');
      }
    } catch (err) {
      console.error('Release pre-order error:', err);
      alert('Network error while releasing pre-order');
    } finally {
      setActionLoading(null);
    }
  };

  // Cancel current shipment and assign a fresh replacement Delhivery waybill & pickup
  const handleReplaceShipment = async (ord, e) => {
    if (e) e.stopPropagation();
    const orderId = typeof ord === 'object' ? ord.orderId : ord;
    const currentAwb = (typeof ord === 'object' ? getOrderWaybill(ord) : null) || 'active shipment';

    const confirmed = window.confirm(
      `Cancel Delhivery shipment (${currentAwb}) and create a fresh replacement shipment for Order #${orderId}?\n\nThis will generate a new Delhivery waybill and reschedule pickup.`
    );
    if (!confirmed) return;

    try {
      setActionLoading(`replace-${orderId}`);
      const res = await fetch(`/api/orders/${orderId}/replace-shipment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(`✓ Shipment replaced! New Waybill: ${data.awbCode || data.waybill || 'Assigned'} (${data.courierName || 'Delhivery Express'})`);
        if (data.order) {
          setOrders((prev) =>
            prev.map((o) => (o.orderId === orderId ? { ...o, ...data.order } : o))
          );
          if (selectedOrder && selectedOrder.orderId === orderId) {
            setSelectedOrder((prev) => ({ ...prev, ...data.order }));
          }
        } else {
          fetchOrders();
        }
      } else {
        alert(data.error || data.message || 'Failed to replace Delhivery shipment');
      }
    } catch (err) {
      console.error('Replace shipment error:', err);
      alert('Network error while replacing shipment');
    } finally {
      setActionLoading(null);
    }
  };

  // Fetch / Generate Delhivery Shipping Label PDF
  const handleGenerateLabel = async (orderId, e) => {
    if (e) e.stopPropagation();
    try {
      setActionLoading(orderId);
      const res = await fetch(`/api/orders/${orderId}/generate-label`, {
        method: 'POST',
      });
      const data = await res.json();

      if (res.ok && data.labelUrl) {
        showToast('✓ Shipping label retrieved from Delhivery!');
        setOrders((prev) =>
          prev.map((o) =>
            o.orderId === orderId
              ? { ...o, delhivery: { ...(o.delhivery || {}), labelUrl: data.directUrl || data.labelUrl } }
              : o
          )
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder((prev) => ({
            ...prev,
            delhivery: { ...(prev.delhivery || {}), labelUrl: data.directUrl || data.labelUrl },
          }));
        }
        window.open(data.labelUrl, '_blank');
      } else {
        alert(data.error || 'Failed to retrieve shipping label from Delhivery');
      }
    } catch (err) {
      console.error('Generate label error:', err);
      alert('Network error while retrieving shipping label');
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    setPaymentDiffData(null);
    setShowPaymentDiff(false);
  }, [selectedOrder?.orderId]);

  const handleRecheckPayment = async (orderId) => {
    if (!orderId) return;
    try {
      setRecheckingPayment(true);
      const res = await fetch(`/api/orders/${orderId}/recheck-payment`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPaymentDiffData(data.diff || data.comparison);
        setShowPaymentDiff(true);
        showToast('✓ Razorpay payment status verified');
        fetchOrders();
      } else {
        alert(data.error || 'Failed to recheck payment with Razorpay');
        if (data.comparison) {
          setPaymentDiffData(data.comparison);
          setShowPaymentDiff(true);
        }
      }
    } catch (err) {
      console.error('Recheck payment error:', err);
      alert('Network error while querying Razorpay API.');
    } finally {
      setRecheckingPayment(false);
    }
  };

  const computeOrderTotals = (items = [], discountVal = 0, shippingOverride = null) => {
    const itemsSubtotal = (items || []).reduce(
      (acc, it) => acc + (Number(it.priceNumber) || 0) * (Number(it.quantity) || 1),
      0
    );
    const shippingFee =
      shippingOverride !== null && shippingOverride !== undefined
        ? Math.max(0, Number(shippingOverride) || 0)
        : items.length === 0
          ? 0
          : itemsSubtotal > 2499
            ? 129
            : 79;
    const discount = Math.max(0, Number(discountVal) || 0);
    const totalAmount = Math.max(0, itemsSubtotal + shippingFee - discount);
    return { itemsSubtotal, shippingFee, discount, totalAmount };
  };

  useEffect(() => {
    if (selectedOrder) {
      const cust = selectedOrder.customer || {};
      const addr = cust.address || selectedOrder.address || {};
      const rawItems = Array.isArray(selectedOrder.items) ? selectedOrder.items : [];
      let rawPaymentMethod = selectedOrder.payment?.method || selectedOrder.paymentMethod || 'partial_cod';
      if (rawPaymentMethod === 'cod') rawPaymentMethod = 'full_cod';
      let rawPaymentStatus = selectedOrder.payment?.status || 'PENDING';
      if (rawPaymentMethod === 'partial_cod' && (rawPaymentStatus === 'PAID' || !selectedOrder.payment?.status)) {
        rawPaymentStatus = 'PARTIALLY_PAID';
      }

      const itemsSubtotal = rawItems.reduce(
        (acc, it) => acc + (Number(it.priceNumber) || 0) * (Number(it.quantity) || 1),
        0
      );
      const initialDiscount = Number(selectedOrder.pricing?.discount ?? selectedOrder.discount ?? 0) || 0;
      const inferredShipping =
        selectedOrder.pricing?.shippingFee ??
        selectedOrder.shippingFee ??
        (selectedOrder.totalAmount > itemsSubtotal
          ? selectedOrder.totalAmount - itemsSubtotal
          : rawItems.length === 0
            ? 0
            : itemsSubtotal > 2499
              ? 129
              : 79);
      const initialShipping = Math.max(0, Number(inferredShipping) || 0);
      const initialTotal = Number(
        selectedOrder.totalAmount ??
          selectedOrder.pricing?.finalTotal ??
          Math.max(0, itemsSubtotal + initialShipping - initialDiscount)
      );

      setEditForm({
        orderId: selectedOrder.orderId,
        fulfillmentStatus: isPreOrderWaiting(selectedOrder) ? 'pre_order' : (selectedOrder.fulfillmentStatus || 'new'),
        status: selectedOrder.status || selectedOrder.fulfillmentStatus || 'new',
        customerName: cust.name || `${cust.firstName || ''} ${cust.lastName || ''}`.trim() || '',
        customerEmail: cust.email || '',
        customerMobile: cust.mobile || selectedOrder.address?.mobile || '',
        houseNo: typeof addr === 'string' ? '' : (addr.houseNo || ''),
        street: typeof addr === 'string' ? addr : (addr.street || addr.roadArea || ''),
        landmark: typeof addr === 'string' ? '' : (addr.landmark || ''),
        city: typeof addr === 'string' ? '' : (addr.city || ''),
        state: typeof addr === 'string' ? '' : (addr.state || ''),
        pincode: typeof addr === 'string' ? '' : (addr.pincode || ''),
        paymentMethod: rawPaymentMethod,
        paymentStatus: rawPaymentStatus,
        advancePaid: selectedOrder.payment?.advancePaid ?? selectedOrder.advancePaid ?? (rawPaymentMethod === 'partial_cod' ? 200 : 0),
        itemsSubtotal,
        shippingFee: initialShipping,
        discount: initialDiscount,
        totalAmount: initialTotal,
        internalNote: selectedOrder.internalNote || selectedOrder.remark || '',
        items: JSON.parse(JSON.stringify(rawItems)),
      });
    } else {
      setEditForm(null);
    }
  }, [selectedOrder]);

  const handlePaymentMethodChange = (newMethod) => {
    if (!editForm) return;
    let nextStatus = editForm.paymentStatus;
    let nextAdvance = editForm.advancePaid;

    if (newMethod === 'partial_cod') {
      nextStatus = 'PARTIALLY_PAID';
      if (!nextAdvance || Number(nextAdvance) === 0 || Number(nextAdvance) === editForm.totalAmount) {
        nextAdvance = 200;
      }
    } else if (newMethod === 'cod' || newMethod === 'full_cod') {
      nextStatus = 'PENDING';
      nextAdvance = 0;
    } else if (newMethod === 'prepaid') {
      nextStatus = 'PAID';
      nextAdvance = editForm.totalAmount;
    }

    setEditForm((prev) => ({
      ...prev,
      paymentMethod: newMethod,
      paymentStatus: nextStatus,
      advancePaid: nextAdvance,
    }));
  };

  const handleAddProductToOrder = () => {
    if (!editForm) return;
    const targetProduct = selectedCatalogProduct || catalogProducts[0] || {
      id: 'aw-essential',
      name: 'Aesthetx Ways Essential',
      priceNumber: 1299,
      image: '',
    };

    const resolvedId = targetProduct.itemId || targetProduct.id || targetProduct._id || `item-${Date.now()}`;
    const newItem = {
      id: resolvedId,
      itemId: targetProduct.itemId || resolvedId,
      slug: targetProduct.slug || null,
      name: targetProduct.name || targetProduct.title || 'Aesthetx Ways Item',
      sku: `${targetProduct.itemId || targetProduct.id || 'AW'}-${newProductSize.replace(/\s+/g, '')}`,
      size: newProductSize,
      quantity: Number(newProductQty) || 1,
      priceNumber: Number(targetProduct.priceNumber || targetProduct.price) || 1299,
      image: targetProduct.image || targetProduct.mainImage || targetProduct.gallery?.[0] || targetProduct.images?.[0] || '',
      isPreOrder: Boolean(targetProduct.inStock === false || targetProduct.hidden || targetProduct.isHidden),
    };

    const nextItems = [...(editForm.items || []), newItem];
    const totals = computeOrderTotals(nextItems, editForm.discount);

    setEditForm((prev) => ({
      ...prev,
      items: nextItems,
      itemsSubtotal: totals.itemsSubtotal,
      shippingFee: totals.shippingFee,
      totalAmount: totals.totalAmount,
      advancePaid: prev.paymentMethod === 'prepaid' && prev.paymentStatus === 'PAID' ? totals.totalAmount : prev.advancePaid,
    }));

    setShowAddProductModal(false);
    setSelectedCatalogProduct(null);
    setProductPickerSearch('');
    setNewProductSize('M');
    setNewProductQty(1);
    showToast(`✓ Added ${newItem.name} (${newItem.size}) to order`);
  };

  const handleRemoveProductFromOrder = (idx) => {
    if (!editForm || !editForm.items) return;
    if (editForm.items.length === 1) {
      const ok = window.confirm('Remove the last product from this order? You will need to add a replacement product before saving.');
      if (!ok) return;
    }
    const itemToRemove = editForm.items[idx];
    const nextItems = editForm.items.filter((_, i) => i !== idx);
    const totals = computeOrderTotals(nextItems, editForm.discount);

    setEditForm((prev) => ({
      ...prev,
      items: nextItems,
      itemsSubtotal: totals.itemsSubtotal,
      shippingFee: totals.shippingFee,
      totalAmount: totals.totalAmount,
      advancePaid:
        prev.paymentMethod === 'prepaid' && prev.paymentStatus === 'PAID'
          ? totals.totalAmount
          : Math.min(Number(prev.advancePaid) || 0, totals.totalAmount || Number(prev.advancePaid) || 0),
    }));
    showToast(`Removed ${itemToRemove?.name || 'item'} from order`);
  };

  const handleSaveOrder = async () => {
    if (!editForm || !selectedOrder) return;
    if (!editForm.items || editForm.items.length === 0) {
      alert('Please add at least 1 product to the order before saving.');
      return;
    }
    setIsSaving(true);
    try {
      const isSettingPreOrder = editForm.fulfillmentStatus === 'pre_order';
      const itemsSubtotal = (editForm.items || []).reduce(
        (acc, it) => acc + (Number(it.priceNumber) || 0) * (Number(it.quantity) || 1),
        0
      );
      const shippingFee = Math.max(0, Number(editForm.shippingFee) || 0);
      const discount = Math.max(0, Number(editForm.discount) || 0);
      const finalTotal = Math.max(0, itemsSubtotal + shippingFee - discount);
      const advancePaidNum = editForm.paymentMethod === 'full_cod' ? 0 : Math.max(0, Number(editForm.advancePaid) || 0);
      const balanceDueNum = Math.max(0, finalTotal - advancePaidNum);

      const payload = {
        orderId: editForm.orderId,
        fulfillmentStatus: editForm.fulfillmentStatus,
        ...(isSettingPreOrder ? { isPreOrder: true, preOrderReleased: false } : {}),
        ...(!isSettingPreOrder && isOrderPreOrder(selectedOrder) ? { preOrderReleased: true } : {}),
        status: editForm.status,
        totalAmount: finalTotal,
        orderTotal: finalTotal,
        subtotal: itemsSubtotal,
        shippingFee,
        discount,
        advancePaid: advancePaidNum,
        balanceDue: balanceDueNum,
        pricing: {
          ...(selectedOrder.pricing || {}),
          subtotal: itemsSubtotal,
          shippingFee,
          discount,
          finalTotal,
          grandTotal: finalTotal,
        },
        customer: {
          ...(selectedOrder.customer || {}),
          name: editForm.customerName,
          email: editForm.customerEmail,
          mobile: editForm.customerMobile,
          address: {
            houseNo: editForm.houseNo,
            street: editForm.street,
            landmark: editForm.landmark,
            city: editForm.city,
            state: editForm.state,
            pincode: editForm.pincode,
          },
        },
        address: {
          ...(selectedOrder.address || {}),
          houseNo: editForm.houseNo,
          street: editForm.street,
          landmark: editForm.landmark,
          city: editForm.city,
          state: editForm.state,
          pincode: editForm.pincode,
          mobile: editForm.customerMobile,
        },
        payment: {
          ...(selectedOrder.payment || {}),
          method: editForm.paymentMethod,
          status: editForm.paymentStatus,
          amount: finalTotal,
          advancePaid: advancePaidNum,
          balanceDue: balanceDueNum,
        },
        items: editForm.items,
        internalNote: editForm.internalNote,
        remark: editForm.internalNote,
      };

      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Order ${editForm.orderId} saved successfully`);
        const updated = data.order || { ...selectedOrder, ...payload };
        setOrders((prev) => prev.map((o) => (o.orderId === editForm.orderId ? updated : o)));
        setSelectedOrder(null);
      } else {
        alert(data.error || 'Failed to save order updates');
      }
    } catch (err) {
      console.error('Save order error:', err);
      alert('Network error while saving order');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkInTransit = async (orderId) => {
    try {
      setActionLoading(orderId);
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          fulfillmentStatus: 'in_transit',
          delhivery: {
            ...(selectedOrder?.delhivery || {}),
            status: 'IN_TRANSIT',
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Order ${orderId} moved to In Transit`);
        await handleSendMockWhatsApp(orderId, 'IN_TRANSIT');
        const updated = data.order || { ...selectedOrder, fulfillmentStatus: 'in_transit' };
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updated : o)));
        setSelectedOrder(updated);
      } else {
        alert(data.error || 'Failed to update order status');
      }
    } catch (err) {
      console.error('In transit error:', err);
      alert('Network error while updating status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      setActionLoading(orderId);
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          fulfillmentStatus: 'delivered',
          delhivery: {
            ...(selectedOrder?.delhivery || {}),
            status: 'DELIVERED',
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Order ${orderId} marked as Delivered!`);
        await handleSendMockWhatsApp(orderId, 'DELIVERED');
        const updated = data.order || { ...selectedOrder, fulfillmentStatus: 'delivered' };
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updated : o)));
        setSelectedOrder(updated);
      } else {
        alert(data.error || 'Failed to mark delivered');
      }
    } catch (err) {
      console.error('Delivered error:', err);
      alert('Network error while updating status');
    } finally {
      setActionLoading(null);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      setActionLoading(orderId);
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          fulfillmentStatus: newStatus,
        }),
      });

      if (res.ok) {
        showToast(`✓ Status updated to ${newStatus}`);
        setOrders((prev) =>
          prev.map((ord) =>
            ord.orderId === orderId ? { ...ord, fulfillmentStatus: newStatus } : ord
          )
        );
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder((prev) => ({ ...prev, fulfillmentStatus: newStatus }));
        }
      }
    } catch (err) {
      console.error('Status update error:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateTestOrder = async () => {
    try {
      setActionLoading('create_test');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Test Order #${data.order.orderId} created!`);
        setOrders((prev) => [data.order, ...prev]);
        setSelectedOrder(data.order);
      } else {
        alert(data.error || 'Failed to create test order');
      }
    } catch (err) {
      console.error('Create test order error:', err);
      alert('Network error while generating test order');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSendMockWhatsApp = async (orderId, template) => {
    try {
      setActionLoading(`wa_${template}`);
      const res = await fetch(`/api/orders/${orderId}/whatsapp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Mock WhatsApp dispatched [${template}]`);
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
        if (selectedOrder && selectedOrder.orderId === orderId) {
          setSelectedOrder(data.order);
        }
      } else {
        alert(data.error || 'Failed to dispatch mock WhatsApp');
      }
    } catch (err) {
      console.error('WhatsApp error:', err);
      alert('Network error triggering mock WhatsApp');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadInvoice = (ord) => {
    if (!ord) return;
    const customer = ord.customer || {};
    const items = ord.items || [];
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocked. Please allow popups to view invoice.');
      return;
    }

    const stateMap = {
      bihar: '10',
      karnataka: '29',
      delhi: '07',
      maharashtra: '27',
      'uttar pradesh': '09',
      'west bengal': '19',
      gujarat: '24',
      haryana: '06',
      punjab: '03',
      rajasthan: '08',
      telangana: '36',
      'tamil nadu': '33',
      kerala: '32',
      jharkhand: '20',
      odisha: '21',
    };
    const custAddr = customer.address || ord.address || {};
    const customerName =
      customer.name ||
      `${customer.firstName || ''} ${customer.lastName || ''}`.trim() ||
      ord.customerName ||
      'Customer';
    const houseNo = custAddr.houseNo || '';
    const street = custAddr.street || custAddr.roadArea || '';
    const landmark = custAddr.landmark || custAddr.locality || '';
    const city = custAddr.city || '';
    const state = custAddr.state || '';
    const pincode = custAddr.pincode || '';
    const country = custAddr.country || (pincode ? 'India' : '');

    const custState = (state || '').toLowerCase().trim();
    const customerStateCode = stateMap[custState] || custAddr.stateCode || '';

    const orderDate = new Date(ord.createdAt || Date.now()).toLocaleDateString('en-GB');
    const invoiceDate = new Date().toLocaleDateString('en-GB');
    const orderNum = ord.orderNumber || ord.orderId?.replace(/\D/g, '') || ord.orderId;
    const invoiceNum = `Retail${String(ord.orderId || '').replace(/\D/g, '').slice(-5).padStart(5, '0') || '00002'}`;
    const channel = `DELHIVERY (${ord.delhivery?.zone || 'SURFACE'})`;
    const shippedBy = getOrderCourier(ord) || 'Delhivery Surface Express';
    const awbNo = getOrderWaybill(ord) || '';

    // Payment & Partial COD Calculation
    const paymentMethodRaw = (ord.payment?.method || 'cod').toLowerCase();
    const isPartialCod = paymentMethodRaw.includes('partial') || Number(ord.payment?.advancePaid) > 0;
    const advancePaid = isPartialCod ? (Number(ord.payment?.advancePaid) || 200) : 0;
    const totalOrderAmount = Number(ord.totalAmount || 0);
    const remainingCodToPay = Math.max(0, totalOrderAmount - advancePaid);

    // Strict display: Only 'cod' or 'prepaid' (never says 'partial cod')
    const paymentMethodDisplay = (paymentMethodRaw === 'prepaid' || paymentMethodRaw === 'online') ? 'prepaid' : 'cod';

    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8"/>
    <title>Tax Invoice - ${ord.orderId}</title>
    <style>
      @font-face {
        font-family: 'Helvetica Now Text';
        src: url('/font/HelveticaNowText.woff2') format('woff2');
        font-weight: 100 450;
      }
      @font-face {
        font-family: 'Helvetica Now Text Medium';
        src: url('/font/HelveticaNowTextMedium.woff2') format('woff2');
        font-weight: 451 900;
      }
      @page {
        size: A4 portrait;
        margin: 0;
      }
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      body {
        font-family: 'Helvetica Now Text', sans-serif;
        color: #333333;
        background: #ffffff;
        width: 595.28pt;
        min-height: 841.89pt;
        padding: 34pt;
        margin: 0 auto;
        box-sizing: border-box;
        font-size: 9.0pt;
        line-height: 1.35;
      }
      .brand-title {
        text-align: center;
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 13.5pt;
        font-weight: 700;
        color: #333333;
        margin-bottom: 11pt;
      }
      .line-dark {
        border: none;
        border-top: 0.75pt solid #5d6975;
        margin: 0;
      }
      .line-light {
        border: none;
        border-top: 0.75pt solid #c1ced9;
        margin: 0;
      }
      .invoice-title {
        text-align: center;
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 21.6pt;
        font-weight: 700;
        letter-spacing: 1.5px;
        color: #333333;
        margin: 9pt 0;
      }
      .three-columns {
        display: flex;
        width: 100%;
        margin-top: 15pt;
        margin-bottom: 12pt;
      }
      .col-shipping {
        width: 157pt;
        padding-right: 8pt;
      }
      .col-sold-by {
        width: 158pt;
        border-left: 0.75pt dashed #cccccc;
        border-right: 0.75pt dashed #cccccc;
        padding: 0 10pt;
        text-align: right;
      }
      .col-invoice-details {
        width: 212pt;
        padding-left: 10pt;
      }
      .col-header {
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 9.0pt;
        font-weight: 700;
        color: #333333;
        margin-bottom: 8pt;
        text-transform:  ;
      }
      .col-header-sold {
        text-align: left;
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 9.0pt;
        font-weight: 700;
        color: #333333;
        margin-bottom: 8pt;
        text-transform:  ;
      }
      .addr-line {
        font-size: 9.0pt;
        line-height: 1.35;
        color: #333333;
        margin-bottom: 1.5pt;
      }
      .sold-line {
        font-size: 9.0pt;
        line-height: 1.35;
        color: #333333;
        margin-bottom: 1.5pt;
        text-align: right;
      }
      .addr-gap {
        height: 10pt;
      }
      .meta-table {
        width: 100%;
        border-collapse: collapse;
      }
      .meta-table td {
        padding: 1.5pt 0;
        vertical-align: top;
      }
      .meta-label {
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 8.2pt;
        font-weight: 700;
        color: #333333;
        text-transform:  ;
        width: 82pt;
      }
      .meta-value {
        font-size: 9.0pt;
        color: #333333;
      }
      .items-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 2pt;
      }
      .items-table th {
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 6.0pt;
        font-weight: 700;
        color: #333333;
        border-bottom: 0.75pt solid #c1ced9;
        padding: 5pt 2pt 4pt 2pt;
        text-transform:  ;
        vertical-align: bottom;
      }
      .items-table td {
        font-size: 6.0pt;
        color: #333333;
        padding: 10pt 2pt;
        vertical-align: top;
      }
      .prod-name {
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 8.2pt;
        font-weight: 700;
        color: #333333;
      }
      .prod-sku {
        font-size: 7.5pt;
        color: #333333;
        margin-top: 2pt;
      }
      .sig-box {
        width: 126pt;
        height: 54pt;
        border: 0.75pt solid #666666;
        margin-bottom: 6pt;
        background: #ffffff;
      }
      .sig-text {
        font-family: 'Helvetica Now Text Medium', sans-serif;
        font-size: 9.0pt;
        font-weight: 700;
        color: #333333;
        line-height: 1.3;
      }
      .reverse-charge {
        font-size: 9.0pt;
        color: #333333;
        margin-top: 14pt;
      }
      @media print {
        html, body {
          width: 595.28pt !important;
          min-height: 841.89pt !important;
          margin: 0 !important;
          padding: 34pt !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    </style>
  </head>
  <body>
    <!-- Top Centered Header -->
    <div class="brand-title">${sellerSettings.companyName || 'Aesthetx Ways'}</div>
    <div class="line-dark"></div>

    <div class="invoice-title">TAX INVOICE</div>
    <div class="line-dark"></div>

    <!-- Three Columns (Shipping Address | Sold By | Invoice Details) -->
    <div class="three-columns">
      <!-- 1. Shipping Address -->
      <div class="col-shipping">
        <div class="col-header">SHIPPING ADDRESS:</div>
        <p class="addr-line" style="font-family: 'Helvetica Now Text Medium', sans-serif; font-weight: 700;">
          ${customerName}
        </p>
        ${(houseNo || street) ? `<p class="addr-line">${[houseNo, street].filter(Boolean).join(', ')}</p>` : ''}
        ${landmark ? `<p class="addr-line">${landmark}</p>` : ''}
        ${(city || state) ? `<p class="addr-line">${[city, state].filter(Boolean).join(', ')}</p>` : ''}
        <div class="addr-gap"></div>
        ${(city || pincode) ? `<p class="addr-line">${[city, pincode].filter(Boolean).join(' ')}</p>` : ''}
        ${state ? `<p class="addr-line">${state}</p>` : ''}
        ${country ? `<p class="addr-line">${country}</p>` : ''}
        ${customerStateCode ? `<p class="addr-line" style="margin-top: 2pt;">State Code : ${customerStateCode}</p>` : ''}
      </div>

      <!-- 2. Sold By (Strictly right-aligned inside middle dashed column) -->
      <div class="col-sold-by">
        <div class="col-header-sold">SOLD BY:</div>
        <p class="sold-line" style="font-family: 'Helvetica Now Text Medium', sans-serif; font-weight: 700;">
          ${sellerSettings.companyName || 'Aesthetx Ways'}
        </p>
        <p class="sold-line">${sellerSettings.addressLine1 || 'Kankarbagh Colony More, Ghrounda'},</p>
        <p class="sold-line">${sellerSettings.addressLine2 || 'Patna, Bihar'}</p>
        <p class="sold-line">${sellerSettings.pincode || '800001'}</p>
        <div class="addr-gap"></div>
        <p class="sold-line">${sellerSettings.city || 'Patna'} ${sellerSettings.pincode || '800001'}</p>
        <p class="sold-line">${sellerSettings.state || 'Bihar'}</p>
        <p class="sold-line">${sellerSettings.country || 'India'}</p>
        <p class="sold-line">State Code : ${sellerSettings.stateCode || '10'}</p>
        <p class="sold-line">Ph: ${sellerSettings.phone || '7033769997'}</p>
        <p class="sold-line">GSTIN No.${sellerSettings.gstin ? ' ' + sellerSettings.gstin : ''}</p>
        <p class="sold-line" style="margin-top: 2pt;">Email:</p>
        <p class="sold-line" style="font-size: 8.5pt;">${sellerSettings.email || 'support@aesthetxways.com'}</p>
      </div>

      <!-- 3. Invoice Details -->
      <div class="col-invoice-details">
        <div class="col-header">INVOICE DETAILS:</div>
        <table class="meta-table">
          <tr>
            <td class="meta-label">INVOICE NO.</td>
            <td class="meta-value">: ${invoiceNum}</td>
          </tr>
          <tr>
            <td class="meta-label">INVOICE DATE</td>
            <td class="meta-value">: ${invoiceDate}</td>
          </tr>
          <tr>
            <td class="meta-label">ORDER NO.</td>
            <td class="meta-value">: ${orderNum}</td>
          </tr>
          <tr>
            <td class="meta-label">ORDER DATE</td>
            <td class="meta-value">: ${orderDate}</td>
          </tr>
          <tr>
            <td class="meta-label">CHANNEL</td>
            <td class="meta-value">: ${channel}</td>
          </tr>
          <tr>
            <td class="meta-label">SHIPPED BY</td>
            <td class="meta-value">: ${shippedBy}</td>
          </tr>
          <tr>
            <td class="meta-label">AWB NO.</td>
            <td class="meta-value">: ${awbNo}</td>
          </tr>
          <tr>
            <td class="meta-label">PAYMENT<br/>METHOD</td>
            <td class="meta-value">: ${paymentMethodDisplay}</td>
          </tr>
          <tr>
            <td class="meta-label">REMARK</td>
            <td class="meta-value">: No Remark.</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Line above product table -->
    <div class="line-light" style="margin-top: 14pt; margin-bottom: 2pt;"></div>

    <!-- Product Items Table -->
    <table class="items-table">
      <thead>
        <tr>
          <th style="text-align: left; width: 24pt;">S.NO.</th>
          <th style="text-align: left; width: 185pt;">PRODUCT NAME</th>
          <th style="text-align: center; width: 26pt;">HSN</th>
          <th style="text-align: center; width: 26pt;">QTY</th>
          <th style="text-align: right; width: 53pt;">UNIT PRICE</th>
          <th style="text-align: right; width: 56pt;">UNIT DISCOUNT</th>
          <th style="text-align: right; width: 36pt;">TAXABLE<br/>VALUE</th>
          <th style="text-align: right; width: 53pt;">CGST<br/><span style="font-weight: normal;">(Value | %)</span></th>
          <th style="text-align: right; width: 43pt;">SGST<br/><span style="font-weight: normal;">(Value | %)</span></th>
          <th style="text-align: right; width: 53pt;">TOTAL<br/><span style="font-weight: normal;">(Including GST)</span></th>
        </tr>
      </thead>
      <tbody>
        ${items.map((it, idx) => {
      const qty = Number(it.quantity || 1);
      const unitPrice = Number(it.priceNumber || 1299);
      const taxableVal = (unitPrice * qty).toFixed(2);
      const sku = it.sku || (it.id ? `${it.id}-${(it.size || 'M').replace(/\s+/g, '-')}` : 'aw-item-M');
      return `
            <tr>
              <td style="text-align: left;">${idx + 1}</td>
              <td style="text-align: left;">
                <div class="prod-name">${it.name || 'Aesthetx Ways Item'}</div>
                <div class="prod-sku">SKU : ${sku}</div>
              </td>
              <td style="text-align: center;">610910</td>
              <td style="text-align: center;">${qty}</td>
              <td style="text-align: right;">Rs. ${unitPrice.toFixed(2)}</td>
              <td style="text-align: right;">0.00</td>
              <td style="text-align: right;">${taxableVal}</td>
              <td style="text-align: right;">0.00 | 0.00</td>
              <td style="text-align: right;">0.00 | 0.00</td>
              <td style="text-align: right;">${taxableVal}</td>
            </tr>
          `;
    }).join('')}
      </tbody>
    </table>

    <!-- Totals Summary Section (Standard bill summary) -->
    <div style="margin-top: 15pt; text-align: right;">
      ${advancePaid > 0 ? `
        <div style="display: flex; justify-content: flex-end; gap: 40pt; font-size: 8.2pt; font-family: 'Helvetica Now Text Medium', sans-serif; font-weight: 700; color: #333333; padding-right: 2pt;">
          <span>Paid in Advance</span>
          <span style="font-family: 'Helvetica Now Text', sans-serif; font-weight: normal; font-size: 9.0pt;">Rs. ${advancePaid.toFixed(2)}</span>
        </div>
      ` : ''}

      <div style="border-top: 0.75pt solid #5d6975; width: 261pt; margin-left: auto; margin-top: 5pt; margin-bottom: 5pt;"></div>

      <div style="display: flex; justify-content: flex-end; gap: 40pt; font-size: 10.5pt; font-family: 'Helvetica Now Text Medium', sans-serif; font-weight: 700; color: #333333; padding-right: 2pt;">
        <span>NET TOTAL (In Value)</span>
        <span>Rs. ${remainingCodToPay.toFixed(2)}</span>
      </div>
    </div>

    <!-- Full-width line below totals -->
    <div class="line-dark" style="margin-top: 10pt; margin-bottom: 22pt;"></div>

    <!-- Bottom Section: Signature & Reverse Charge -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
      <div>
        <div class="sig-box"></div>
        <div class="sig-text">
          Authorized Signature for<br/>
          ${sellerSettings.companyName || 'Aesthetx Ways'}
        </div>
      </div>
      <div class="reverse-charge">
        Whether tax is payable under reverse charge- ${sellerSettings.reverseCharge || 'No'}
      </div>
    </div>

    <script>
      window.onload = function() {
        window.print();
      };
    </script>
  </body>
</html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    showToast(`✓ Generated Tax Invoice for #${ord.orderId}`);
  };

  const handleCloneOrder = async (ord) => {
    try {
      setActionLoading(`clone_${ord.orderId}`);
      const clonedNum = Math.floor(100000 + Math.random() * 900000);
      const newOrderId = `order${clonedNum}`;
      const payload = {
        ...ord,
        _id: undefined,
        orderId: newOrderId,
        createdAt: new Date(),
        updatedAt: new Date(),
        fulfillmentStatus: 'ready_to_ship',
        trackingNumber: null,
        delhivery: {
          waybill: null,
          courierName: null,
          labelUrl: null,
          status: 'NEW',
        },
        shiprocket: null,
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✓ Cloned order to #${newOrderId}`);
        setOrders((prev) => [data.order, ...prev]);
        setSelectedOrder(data.order);
      } else {
        alert(data.error || 'Failed to clone order');
      }
    } catch (err) {
      console.error(err);
      alert('Error cloning order');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMoveToOnHold = async (ord) => {
    const nextStatus = ord.fulfillmentStatus === 'on_hold' ? 'new' : 'on_hold';
    await updateStatus(ord.orderId, nextStatus);
    showToast(
      nextStatus === 'on_hold'
        ? `✓ Order ${ord.orderId} moved to On Hold`
        : `✓ Order ${ord.orderId} restored to Ready to Process`
    );
  };
  const handleMoveToHold = handleMoveToOnHold;

  const handleAddOrderTag = (ord) => {
    const tag = window.prompt('Enter tag to add (e.g. VIP, Urgent, Address Checked):');
    if (!tag || !tag.trim()) return;
    showToast(`✓ Added tag "${tag.trim()}" to #${ord.orderId}`);
  };

  const handleExportCSV = () => {
    if (!filteredOrders.length) {
      showToast('No orders to export');
      return;
    }
    const headers = [
      'Order ID',
      'Date',
      'Customer Name',
      'Phone',
      'Email',
      'Status',
      'Payment Method',
      'Amount (INR)',
      'AWB Code',
      'Courier',
    ];
    const rows = filteredOrders.map((o) => [
      `"${o.orderId}"`,
      `"${new Date(o.createdAt || Date.now()).toISOString().split('T')[0]}"`,
      `"${(o.customer?.name || '').replace(/"/g, '""')}"`,
      `"${o.customer?.mobile || ''}"`,
      `"${o.customer?.email || ''}"`,
      `"${o.fulfillmentStatus || 'ready_to_ship'}"`,
      `"${o.payment?.method || 'prepaid'}"`,
      Number(o.totalAmount || 0),
      `"${getOrderWaybill(o) || ''}"`,
      `"${getOrderCourier(o) || 'Delhivery Surface Express'}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `aesthetx_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`✓ Exported ${filteredOrders.length} orders to CSV`);
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard?.writeText(text);
    showToast(`Copied ${label} to clipboard!`);
  };

  const dailyStats = useMemo(() => {
    let toDispatch = 0;
    let pickupToday = 0;
    let deliveryToday = 0;
    let attention = 0;
    const todayLabelUrls = [];

    for (const ord of orders) {
      if (ord.payment?.status === 'PENDING_PAYMENT') continue;
      const stage = getOrderStage(ord);
      if (stage === 'new' || stage === 'ready_to_ship') toDispatch += 1;
      if (isOrderPickupToday(ord)) {
        pickupToday += 1;
        const lbl = ord.delhivery?.labelUrl || ord.shiprocket?.labelUrl;
        if (lbl) todayLabelUrls.push(lbl);
      }
      if (isOrderOutForDeliveryToday(ord)) deliveryToday += 1;
      if (hasOrderException(ord)) attention += 1;
    }

    return { toDispatch, pickupToday, deliveryToday, attention, todayLabelUrls };
  }, [orders]);

  const codPayoutStats = useMemo(() => {
    const deliveredCod = [];
    let pendingAmount = 0;
    let pendingCount = 0;
    let remittedAmount = 0;
    let remittedCount = 0;
    let inTransitCodAmount = 0;
    let inTransitCodCount = 0;

    for (const ord of orders) {
      if (ord.payment?.status === 'PENDING_PAYMENT') continue;
      if (!isCodOrder(ord)) continue;
      const stage = getOrderStage(ord);
      if (stage === 'cancelled' || stage === 'rto') continue;

      const codAmt = getOrderCodAmount(ord);
      if (stage === 'delivered') {
        const rem = getRemittanceInfo(ord);
        deliveredCod.push({ ord, rem, codAmt });
        if (rem.isRemitted) {
          remittedAmount += Number(getOrderShipping(ord)?.remittedAmount || codAmt);
          remittedCount += 1;
        } else {
          pendingAmount += codAmt;
          pendingCount += 1;
        }
      } else if (stage === 'pickups' || stage === 'in_transit' || stage === 'ready_to_ship' || stage === 'new') {
        inTransitCodAmount += codAmt;
        inTransitCodCount += 1;
      }
    }

    return {
      deliveredCod,
      pendingAmount,
      pendingCount,
      remittedAmount,
      remittedCount,
      inTransitCodAmount,
      inTransitCodCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      if (ord.payment?.status === 'PENDING_PAYMENT' && !q) return false;

      if (q) {
        const orderIdMatch = (ord.orderId || '').toLowerCase().includes(q);
        const nameMatch = (ord.customer?.name || ord.customerName || `${ord.customer?.firstName || ''} ${ord.customer?.lastName || ''}`).toLowerCase().includes(q);
        const emailMatch = (ord.customer?.email || ord.customerEmail || '').toLowerCase().includes(q);
        const phoneMatch = (ord.customer?.mobile || ord.customerPhone || ord.address?.mobile || '').includes(q);
        const awbMatch = (getOrderWaybill(ord) || '').toLowerCase().includes(q);
        const courierMatch = (getOrderCourier(ord) || '').toLowerCase().includes(q);

        const productMatch = (ord.items || []).some((item) => {
          const title = (item.name || item.title || item.productName || '').toLowerCase();
          const sku = (item.sku || item.id || item.productId || '').toLowerCase();
          const size = String(item.size || '').toLowerCase();
          const color = (item.color || '').toLowerCase();
          const category = (item.category || '').toLowerCase();
          return (
            title.includes(q) ||
            sku.includes(q) ||
            size.includes(q) ||
            color.includes(q) ||
            category.includes(q)
          );
        });

        if (!orderIdMatch && !nameMatch && !emailMatch && !phoneMatch && !awbMatch && !courierMatch && !productMatch) {
          return false;
        }
      }

      const stage = getOrderStage(ord);

      if (quickFilter === 'to_dispatch') return stage === 'new' || stage === 'ready_to_ship';
      if (quickFilter === 'pickup_today') return isOrderPickupToday(ord);
      if (quickFilter === 'delivery_today') return isOrderOutForDeliveryToday(ord);
      if (quickFilter === 'attention') return hasOrderException(ord);
      if (quickFilter === 'cod_pending') return stage === 'delivered' && isCodOrder(ord) && !getRemittanceInfo(ord).isRemitted;

      if (activeTab === 'all') return true;
      return stage === activeTab;
    });
  }, [orders, activeTab, quickFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / itemsPerPage));
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(start, start + itemsPerPage);
  }, [filteredOrders, currentPage, itemsPerPage]);

  const tabCounts = useMemo(() => {
    const counts = {
      new: 0,
      ready_to_ship: 0,
      pre_order: 0,
      on_hold: 0,
      pickups: 0,
      in_transit: 0,
      delivered: 0,
      rto: 0,
      all: 0,
    };

    orders.forEach((ord) => {
      if (ord.payment?.status === 'PENDING_PAYMENT') return;
      counts.all += 1;
      const stage = getOrderStage(ord);
      if (stage !== 'cancelled' && counts[stage] !== undefined) {
        counts[stage] += 1;
      }
    });

    return counts;
  }, [orders]);

  // Keyboard Shortcuts: Option + Shift + I (Invoice), Option + Shift + E (Edit Order)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.code === 'KeyI')) {
        e.preventDefault();
        const target = selectedOrder || paginatedOrders[0];
        if (target) handleDownloadInvoice(target);
      }
      if (e.altKey && e.shiftKey && (e.key === 'E' || e.key === 'e' || e.code === 'KeyE')) {
        e.preventDefault();
        const target = selectedOrder || paginatedOrders[0];
        if (target) setSelectedOrder(target);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOrder, paginatedOrders]);

  const navTabs = [
    { id: 'new', label: 'New' },
    { id: 'ready_to_ship', label: 'Ready to Ship' },
    { id: 'pre_order', label: 'Pre-Order' },
    { id: 'on_hold', label: 'Hold' },
    { id: 'pickups', label: 'Pickup & Manifested' },
    { id: 'in_transit', label: 'In Transit' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'rto', label: 'RTO' },
    { id: 'all', label: 'All' },
  ];

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#111111] text-white text-[13px] px-5 py-2.5 rounded-full border border-neutral-800 shadow-2xl flex items-center gap-2 animate-toast pointer-events-none">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Edge-to-edge custom scrollbar styles */}
      <style jsx global>{`
        .custom-table-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #a3a3a3 #f5f5f5;
        }
        .custom-table-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .custom-table-scrollbar::-webkit-scrollbar-track {
          background: #f5f5f5;
        }
        .custom-table-scrollbar::-webkit-scrollbar-thumb {
          background: #a3a3a3;
          border-radius: 4px;
        }
        .custom-table-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555555;
        }
      `}</style>

      <div className="w-full flex-1 flex flex-col p-3 pb-24 sm:p-6 lg:p-8 lg:pb-8 text-[#111111]" style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}>

        {/* 1. TOP HEADER ROW */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4 mb-3.5 sm:mb-6">

          {/* Mobile top bar: Title + Sync side-by-side */}
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] sm:text-[22px] font-bold text-[#111111] tracking-tight">
                Orders
              </h1>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            </div>

            <button
              type="button"
              onClick={async () => {
                await syncDelhivery(false);
                await fetchOrders();
              }}
              className="md:hidden flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-[11.5px] font-medium text-[#111111] shadow-2xs transition-colors cursor-pointer"
              title="Sync with Delhivery & Refresh"
            >
              <RefreshCw className={`w-3 h-3 text-neutral-700 ${loading || isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>

          {/* Center: Search Group */}
          <div className="flex-1 max-w-[500px]">
            <form onSubmit={handleSearchSubmit} className="flex items-center border border-neutral-300 rounded-lg bg-white overflow-hidden shadow-2xs focus-within:border-[#111111] transition-all">
              <div className="flex items-center gap-2 px-2.5 sm:px-3 flex-1">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order ID, Buyer, Product, Phone..."
                  className="w-full py-1.5 sm:py-2 text-[12px] sm:text-[13px] outline-none text-[#111111] placeholder:text-neutral-400 bg-transparent"
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    if (searchTimeoutRef.current) {
                      clearTimeout(searchTimeoutRef.current);
                    }
                    setCurrentPage(1);
                    fetchOrders('');
                  }}
                  className="px-2 text-neutral-400 hover:text-black text-xs cursor-pointer"
                >
                  Clear
                </button>
              )}
            </form>
          </div>

          {/* Desktop Right: Live Sync Status & Refresh */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {lastSyncedAt && (
              <span className="text-[11.5px] text-neutral-500">
                Synced {lastSyncedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              type="button"
              onClick={async () => {
                await syncDelhivery(false);
                await fetchOrders();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-[13px] font-medium text-[#111111] shadow-2xs transition-colors cursor-pointer"
              title="Sync with Delhivery & Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-neutral-700 ${loading || isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>

        </div>

        {/* 1B. TODAY'S DISPATCH & LIVE PARCEL COMMAND BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 mb-3.5 sm:mb-5">
          <button
            type="button"
            onClick={() => {
              setQuickFilter((prev) => (prev === 'to_dispatch' ? null : 'to_dispatch'));
              setCurrentPage(1);
            }}
            className={`text-left p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
              quickFilter === 'to_dispatch'
                ? 'border-[#111111] bg-neutral-100/80 shadow-xs'
                : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-500 truncate">To Dispatch</span>
              <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-500 shrink-0" />
            </div>
            <p className="text-[18px] sm:text-[22px] font-medium text-[#111111] mt-0.5 sm:mt-1 leading-tight">{dailyStats.toDispatch}</p>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-0.5 truncate">1-click Delhivery dispatch</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter((prev) => (prev === 'pickup_today' ? null : 'pickup_today'));
              setCurrentPage(1);
            }}
            className={`text-left p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
              quickFilter === 'pickup_today'
                ? 'border-[#0B7D3E] bg-[#EAF7EE]/60 shadow-xs'
                : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-500 truncate">Pickup Today</span>
              <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0B7D3E] shrink-0" />
            </div>
            <div className="flex items-baseline justify-between mt-0.5 sm:mt-1">
              <p className="text-[18px] sm:text-[22px] font-medium text-[#111111] leading-tight">{dailyStats.pickupToday}</p>
              {dailyStats.todayLabelUrls.length > 0 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    dailyStats.todayLabelUrls.forEach((u) => window.open(u, '_blank'));
                  }}
                  className="text-[10px] sm:text-[11px] font-medium text-[#0B7D3E] underline hover:opacity-80"
                >
                  Open {dailyStats.todayLabelUrls.length} Labels
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-0.5 truncate">Scheduled pickup today</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter((prev) => (prev === 'delivery_today' ? null : 'delivery_today'));
              setCurrentPage(1);
            }}
            className={`text-left p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
              quickFilter === 'delivery_today'
                ? 'border-[#111111] bg-neutral-100/80 shadow-xs'
                : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-500 truncate">Reaching Today</span>
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600 shrink-0" />
            </div>
            <p className="text-[18px] sm:text-[22px] font-medium text-[#111111] mt-0.5 sm:mt-1 leading-tight">{dailyStats.deliveryToday}</p>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-0.5 truncate">Out for Delivery today</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter((prev) => (prev === 'attention' ? null : 'attention'));
              setCurrentPage(1);
            }}
            className={`text-left p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
              quickFilter === 'attention'
                ? 'border-amber-600  shadow-xs'
                : dailyStats.attention > 0
                  ? 'border-amber-300 /40 hover:border-amber-500'
                  : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-500 truncate">Needs Attention</span>
              <AlertTriangle className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${dailyStats.attention > 0 ? 'text-amber-600' : 'text-neutral-400'}`} />
            </div>
            <p className={`text-[18px] sm:text-[22px] font-medium mt-0.5 sm:mt-1 leading-tight ${dailyStats.attention > 0 ? 'text-amber-800' : 'text-[#111111]'}`}>
              {dailyStats.attention}
            </p>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-0.5 truncate">Exceptions / failed sync</p>
          </button>

          <button
            type="button"
            onClick={() => setShowCodPayoutsModal(true)}
            className={`col-span-2 sm:col-span-1 text-left p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
              quickFilter === 'cod_pending'
                ? 'border-[#111111] bg-neutral-100/80 shadow-xs'
                : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-500 truncate">COD Payouts (48h)</span>
              <IndianRupee className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-700 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between gap-1.5 mt-0.5 sm:mt-1">
              <p className="text-[18px] sm:text-[22px] font-medium text-[#111111] leading-tight">
                ₹{codPayoutStats.pendingAmount.toLocaleString('en-IN')}
              </p>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#111111] underline hover:opacity-80 shrink-0">
                Manage / CSV
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-0.5 truncate">
              {codPayoutStats.pendingCount} pending · Settled ₹{codPayoutStats.remittedAmount.toLocaleString('en-IN')}
            </p>
          </button>
        </div>

        {/* 2. PRIMARY NAVIGATION TABS */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 border-b border-neutral-200 overflow-x-auto scrollbar-none mb-3 sm:mb-4">
          {navTabs.map((tab) => {
            const isActive = !quickFilter && activeTab === tab.id;
            const count = tabCounts[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setQuickFilter(null);
                  setActiveTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`pb-2 sm:pb-3 text-[12px] sm:text-[13.5px] font-medium transition-all cursor-pointer whitespace-nowrap relative ${isActive
                  ? 'text-[#111111] border-b-2 border-[#111111]'
                  : 'text-neutral-500 hover:text-[#111111] border-b-2 border-transparent'
                  }`}
              >
                <span>{tab.label}</span>
                {count > 0 && tab.id !== 'all' && (
                  <span className={`ml-1 text-[10px] sm:text-[10.5px] px-1.5 py-0.2 rounded-full font-medium ${isActive ? 'bg-[#111111] text-white' : 'bg-neutral-200 text-neutral-700'
                    }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 3. ORDER COUNTS */}
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-2">
            <p className="text-[11.5px] sm:text-[12.5px] text-neutral-500 font-normal">
              Showing {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'} (Page {currentPage} of {totalPages})
            </p>
            {quickFilter && (
              <button
                type="button"
                onClick={() => setQuickFilter(null)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[10.5px] sm:text-[11px] font-medium cursor-pointer"
              >
                <span>Filter: {quickFilter.replace('_', ' ')}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* 5. ORDERS TABLE & PAGINATION CONTAINER (Dynamic Viewport Height & Edge-to-Edge Bleed) */}
        <div className="w-full flex-1 flex flex-col min-h-[calc(100vh-230px)]">

          <div className="-mx-3 sm:-mx-6 lg:-mx-8 w-[calc(100%+1.5rem)] sm:w-[calc(100%+3rem)] lg:w-[calc(100%+4rem)] overflow-x-auto overflow-y-hidden border-t border-b border-neutral-200 bg-white flex-1 custom-table-scrollbar">
            {/* Table Header Row */}
            <div className="grid grid-cols-[28px_minmax(120px,1.15fr)_minmax(150px,1.4fr)_minmax(120px,1.15fr)_minmax(95px,0.9fr)_minmax(145px,1.1fr)_minmax(130px,1.2fr)_minmax(85px,0.75fr)_minmax(85px,0.75fr)] gap-2 px-4 sm:px-5 py-3 text-[11px] sm:text-[11.5px] font-medium text-neutral-600   tracking-wider border-b border-neutral-200 bg-neutral-100/90 rounded-none min-w-[1020px] w-full select-none">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedOrders.length > 0 && selectedOrders.length === paginatedOrders.length}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded text-black accent-black cursor-pointer"
                />
              </div>
              <div>Order Details</div>
              <div>Customer details</div>
              <div>Product Details</div>
              <div>Package Details</div>
              <div>Payment</div>
              <div>Pickup & Dispatch</div>
              <div>Status</div>
              <div className="text-right pr-2">Action</div>
            </div>

            {/* Table Body / Order Cards */}
            {loading ? (
              <div className="divide-y divide-neutral-200 min-w-[1020px] w-full bg-white">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white px-4 sm:px-5 py-3.5 grid grid-cols-[28px_minmax(120px,1.15fr)_minmax(150px,1.4fr)_minmax(120px,1.15fr)_minmax(95px,0.9fr)_minmax(145px,1.1fr)_minmax(130px,1.2fr)_minmax(85px,0.75fr)_minmax(85px,0.75fr)] gap-2 items-center">
                    <div className="w-4 h-4 rounded bg-neutral-200" />
                    <div className="space-y-2">
                      <div className="w-24 h-4 rounded bg-neutral-200" />
                      <div className="w-20 h-3 rounded bg-neutral-100" />
                    </div>
                    <div className="space-y-2">
                      <div className="w-32 h-4 rounded bg-neutral-200" />
                      <div className="w-24 h-3 rounded bg-neutral-100" />
                    </div>
                    <div className="space-y-2">
                      <div className="w-36 h-4 rounded bg-neutral-200" />
                      <div className="w-20 h-3 rounded bg-neutral-100" />
                    </div>
                    <div className="w-24 h-4 rounded bg-neutral-100" />
                    <div className="w-16 h-4 rounded bg-neutral-200" />
                    <div className="w-20 h-4 rounded bg-neutral-100" />
                    <div className="w-14 h-6 rounded-full bg-neutral-200" />
                    <div className="w-20 h-7 rounded bg-neutral-200" />
                  </div>
                ))}
              </div>
            ) : paginatedOrders.length > 0 ? (
              <div className="divide-y divide-neutral-200 min-w-[1020px] w-full bg-white">
                {paginatedOrders.map((ord) => {
                  const customer = ord.customer || {};
                  const customerName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || ord.customerName || 'Customer';
                  const email = customer.email || ord.customerEmail || '—';
                  const rawPhone = customer.mobile || ord.customerPhone || ord.address?.mobile || '';
                  const isPhoneUnmasked = !!unmaskedPhones[ord.orderId];
                  const displayPhone = isPhoneUnmasked ? (rawPhone ? `+91 ${rawPhone}` : '—') : (rawPhone ? 'xxxxxxxxxx' : '—');

                  const addr = customer.address || ord.address || {};
                  const fullAddress = typeof addr === 'string' ? addr : [addr.houseNo, addr.street || addr.roadArea, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');

                  const items = ord.items || [];
                  const firstItem = items[0] || {};

                  const stage = getOrderStage(ord);
                  const isCancelled = stage === 'cancelled';
                  const isHold = stage === 'on_hold';
                  const isPreOrderPending = stage === 'pre_order';
                  const isPreOrder = isOrderPreOrder(ord);
                  const isNew = stage === 'new';
                  const isReadyToShip = stage === 'ready_to_ship';
                  const isPickup = stage === 'pickups';
                  const isInTransit = stage === 'in_transit';
                  const isDelivered = stage === 'delivered';
                  const isRto = stage === 'rto';
                  const isPickupException = hasOrderException(ord);
                  const pickupToday = isOrderPickupToday(ord);
                  const deliveryToday = isOrderOutForDeliveryToday(ord);
                  const ship = getOrderShipping(ord);
                  const latestScan = Array.isArray(ship?.activities) ? ship.activities[0] : null;
                  const currentHubLabel = ship?.currentHub || latestScan?.location || '';
                  const latestActivityLabel = ship?.latestActivity || latestScan?.activity || '';

                  const isCod = ord.payment?.method === 'partial_cod' || ord.payment?.method === 'cod' || ord.payment?.method === 'full_cod';
                  const isDeliveredTab = activeTab === 'delivered' || isDelivered;
                  const codCollectAmount = ord.payment?.balanceDue || ord.payment?.codBalance || ship?.remittance?.codAmount || ord.totalAmount || 0;
                  const displayAmount = isDeliveredTab && isCod && ord.payment?.method === 'partial_cod'
                    ? Number(codCollectAmount)
                    : Number(ord.totalAmount || ord.amount || 0);

                  const isSelected = selectedOrders.includes(ord.orderId);
                  const hasEmail = ord.emailLogs && ord.emailLogs.length > 0;
                  const hasWhatsApp = ord.whatsappLogs && ord.whatsappLogs.length > 0;

                  const dateObj = ord.createdAt ? new Date(ord.createdAt) : new Date();
                  const formattedDate = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                  const formattedTime = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

                  return (
                    <div
                      key={ord.orderId}
                      onClick={() => setSelectedOrder(ord)}
                      className={`grid grid-cols-[28px_minmax(120px,1.15fr)_minmax(150px,1.4fr)_minmax(120px,1.15fr)_minmax(95px,0.9fr)_minmax(145px,1.1fr)_minmax(130px,1.2fr)_minmax(85px,0.75fr)_minmax(85px,0.75fr)] gap-2 px-4 sm:px-5 py-3.5 bg-white transition-colors cursor-pointer items-start text-[12.5px] relative hover:bg-neutral-50/80 ${isSelected
                        ? 'bg-neutral-50/90 font-medium'
                        : ''
                        }`}
                    >

                      {/* 1. Checkbox */}
                      <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => toggleSelectRow(ord.orderId, e)}
                          className="w-4 h-4 rounded text-black accent-black cursor-pointer"
                        />
                      </div>

                      {/* 2. Order Details */}
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(ord);
                            }}
                            className="text-[#111111] font-bold hover:underline cursor-pointer block tracking-tight text-[13.5px]"
                          >
                            {ord.orderId}
                          </span>
                          {isPreOrder && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9.5px] font-semibold  text-[#b07800]">
                              PRE-ORDER
                            </span>
                          )}
                        </div>

                        <p className="text-[11.5px] text-neutral-500 mt-0.5">
                          {formattedDate} | {formattedTime}
                        </p>

                        {(() => {
                          const awb = getOrderWaybill(ord);
                          return (
                            <div className="flex items-center gap-1.5 text-[11px] mt-1.5">
                              <Truck className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                              {awb ? (
                                <a
                                  href={`https://www.delhivery.com/track/package/${encodeURIComponent(awb)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-black font-medium underline underline-offset-2 hover:opacity-80 transition-opacity cursor-pointer truncate"
                                  title={`Track Waybill ${awb} on Delhivery`}
                                >
                                  {awb}
                                </a>
                              ) : (
                                <span className="text-neutral-400 font-normal">Waybill: Pending</span>
                              )}
                            </div>
                          );
                        })()}

                        {hasEmail ? (
                          <div className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-medium text-neutral-800 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-200" title={`Email sent to ${ord.customer?.email || 'customer'}`}>
                            <Mail className="w-3 h-3 text-neutral-700" />
                            <span>Email Sent</span>
                          </div>
                        ) : hasWhatsApp ? (
                          <div className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-medium text-neutral-800 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-200">
                            <MessageSquare className="w-3 h-3 text-neutral-700" />
                            <span>WA Alert Sent</span>
                          </div>
                        ) : null}
                      </div>

                      {/* 3. Customer Details */}
                      <div>
                        <p className="font-semibold text-[#111111] text-[13px]">
                          {customerName}
                        </p>

                        <p className="text-[12px] text-neutral-500 truncate max-w-full mt-0.5" title={email}>
                          {email}
                        </p>

                        <div className="flex items-center gap-1.5 text-[12px] text-neutral-600 mt-0.5">
                          <span>{displayPhone}</span>
                          <button
                            type="button"
                            onClick={(e) => togglePhoneMask(ord.orderId, e)}
                            className="text-neutral-400 hover:text-black transition-colors p-0.5 cursor-pointer"
                            title={isPhoneUnmasked ? 'Mask phone' : 'Reveal phone'}
                          >
                            {isPhoneUnmasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        <div className="relative group/addr block max-w-full mt-1" onClick={(e) => e.stopPropagation()}>
                          <div className="text-[11.5px] text-neutral-500 truncate cursor-pointer border-b border-dotted border-neutral-300 hover:text-black transition-colors">
                            {fullAddress || 'Patna, Bihar'}
                          </div>

                          {/* Hover Bridge & Toolbox */}
                          <div className="invisible group-hover/addr:visible opacity-0 group-hover/addr:opacity-100 transition-opacity duration-150 absolute top-full left-0 pt-1 z-50 pointer-events-auto">
                            <div className="w-68 p-3 bg-white rounded-lg shadow-lg border border-neutral-200 text-left select-text space-y-2">
                              <div className="text-[11.5px] font-normal text-neutral-700 leading-relaxed">
                                {formatAddressLines(addr, fullAddress).map((line, idx) => (
                                  <p key={idx}>{line}</p>
                                ))}
                              </div>
                              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] font-normal text-neutral-400">
                                <span>Shipping Address</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard?.writeText(fullAddress);
                                    showToast('Address copied');
                                  }}
                                  className="text-neutral-600 hover:text-black font-normal underline hover:no-underline cursor-pointer"
                                >
                                  Copy
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Address Validity & Probability Score Pie Chart */}
                        <div>
                          <AddressScorePieChart
                            score={ship?.addressScore}
                            category={ship?.addressCategory}
                            risk={ship?.addressRisk}
                            address={addr}
                          />
                        </div>
                      </div>

                      {/* 4. Product Details */}
                      <div>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {(() => {
                            const productUrl = getStorefrontProductUrl(firstItem);
                            return productUrl ? (
                              <a
                                href={productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="font-medium text-[#111111] text-[13px] truncate hover:underline"
                                title={`Open ${firstItem.name || 'product'} on store`}
                              >
                                {firstItem.name || 'Aesthetx Ways Item'}
                              </a>
                            ) : (
                              <p className="font-medium text-[#111111] text-[13px] truncate" title={firstItem.name || 'Aesthetx Ways Item'}>
                                {firstItem.name || 'Aesthetx Ways Item'}
                              </p>
                            );
                          })()}
                        </div>

                        <p className="text-[11.5px] text-neutral-500 mt-0.5 truncate">
                          Size: {firstItem.size || 'M'} &bull; Qty: {firstItem.quantity || 1}
                        </p>

                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(ord);
                            }}
                            className="text-[11.5px] text-neutral-800 hover:underline font-medium mt-1 block"
                          >
                            +{items.length - 1} more item{items.length - 1 > 1 ? 's' : ''}
                          </button>
                        )}
                      </div>

                      {/* 5. Package Details (Exact Volume, Weight & Courier Rate) */}
                      {(() => {
                        const pkg = getOrderPackageInfo(ord, logisticsSettings);
                        const courierName = getOrderCourier(ord) || 'Delhivery Surface Express';
                        const shippingFee = ord.delhivery?.cost || ord.delhivery?.totalCost || ord.shiprocket?.rate || ord.shiprocket?.deliveryPrice;
                        const zoneTag = ord.delhivery?.zone ? `Zone ${ord.delhivery.zone}` : null;
                        return (
                          <div className="text-[11.5px] text-neutral-600 space-y-0.5">
                            <p>
                              <span className="text-neutral-500">Dead / Slab:</span>{' '}
                              <span className="font-medium text-[#111111]">{pkg.deadWeight} / {pkg.chargeWeight} kg</span>
                            </p>
                            <p className="text-neutral-600">{pkg.dimsLabel} (Vol {pkg.volWeight} kg)</p>
                            <p className="text-[11px] text-neutral-800 font-medium truncate" title={courierName}>
                              {courierName}
                              {shippingFee ? ` • ₹${Number(shippingFee).toFixed(2)}` : ''}
                              {zoneTag ? ` (${zoneTag})` : ''}
                            </p>
                          </div>
                        );
                      })()}

                      {/* 6. Payment */}
                      <div>
                        <p className="font-medium text-[#111111] text-[13.5px]">
                          ₹ {displayAmount.toLocaleString('en-IN', isDeliveredTab && isCod ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}
                        </p>
                        <div className="mt-1">
                          {isDeliveredTab && isCod ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#f4f4f4] text-[#e04f16]">
                              COD
                            </span>
                          ) : ord.payment?.method === 'full_cod' || ord.payment?.method === 'cod' ? (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium  text-amber-900 border-amber-300">
                              Full COD
                            </span>
                          ) : ord.payment?.method === 'partial_cod' ? (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-neutral-100 text-red-800 border-neutral-200">
                              Partial COD
                            </span>
                          ) : (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-neutral-100 text-green-800 border-neutral-200">
                              Prepaid
                            </span>
                          )}
                        </div>

                        {/* Remittance Detail Card for Delivered COD orders */}
                        {isDeliveredTab && isCod && (() => {
                          const rem = getRemittanceInfo(ord);
                          return (
                            <div className="mt-2 p-2 bg-[#f4f4f4] rounded text-[11px] leading-tight">
                              <p className="text-neutral-500 font-normal">{rem.label}</p>
                              <p className="font-medium text-neutral-800 mt-0.5">{rem.value}</p>
                              {rem.dateText && (
                                <p className="text-[10px] text-neutral-500 font-normal mt-0.5">Paid on: {rem.dateText}</p>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* 7. Live Parcel Location & Pickup Status */}
                      <div onClick={(e) => e.stopPropagation()} className="space-y-1 min-w-0">
                        {(() => {
                          const currentHub = PICKUP_HUBS[ord.pickupLocation] || PICKUP_HUBS.patna;
                          const schedDate = ord.delhivery?.pickupScheduledDate || ord.delhivery?.pickupDate || ord.shiprocket?.pickupScheduledDate || ord.shiprocket?.pickupDate;
                          const exReason = ord.delhivery?.pickupExceptionReason || ord.shiprocket?.pickupExceptionReason;
                          const manifestUrl = ord.delhivery?.manifestUrl || ord.shiprocket?.manifestUrl;
                          const edd = ord.delhivery?.edd || ord.shiprocket?.edd;

                          if (isPickup) {
                            return (
                              <>
                                {isPickupException ? (
                                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-medium  text-amber-800  ">
                                    <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                                    <span>PICKUP EXCEPTION</span>
                                  </div>
                                ) : pickupToday ? (
                                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-medium bg-[#EAF7EE] text-[#0B7D3E] border border-[#b9e6c9]">
                                    <span>COMING TODAY</span>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-medium bg-[#EAF7EE] text-[#0B7D3E]">
                                    <span>PICKUP SCHEDULED</span>
                                  </div>
                                )}

                                <p className="text-[12px] font-medium text-[#111111] leading-tight">
                                  {formatScheduleDateLabel(schedDate)}
                                </p>

                                {isPickupException && (
                                  <div className="space-y-1 pt-0.5">
                                    <p className="text-[10.5px] text-amber-700 font-medium leading-tight">
                                      {exReason || 'Courier pickup exception'}
                                    </p>
                                    <button
                                      type="button"
                                      disabled={actionLoading === `replace-${ord.orderId}`}
                                      onClick={(e) => handleReplaceShipment(ord, e)}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-medium border border-amber-300 transition-colors cursor-pointer"
                                      title="Cancel current shipment & generate replacement Delhivery waybill"
                                    >
                                      {actionLoading === `replace-${ord.orderId}` ? (
                                        <RefreshCw className="w-2.5 h-2.5 animate-spin text-amber-800" />
                                      ) : (
                                        <RotateCcw className="w-2.5 h-2.5 text-amber-700" />
                                      )}
                                      <span>Replace Waybill</span>
                                    </button>
                                  </div>
                                )}

                                <p className="text-[10.5px] text-neutral-500 truncate">
                                  {ord.delhivery?.pickupLocation || currentHub.name}
                                </p>

                                {manifestUrl && (
                                  <a
                                    href={manifestUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[11px] font-medium text-neutral-700 hover:text-black underline inline-flex items-center gap-1"
                                  >
                                    <FileText className="w-3 h-3 text-neutral-500" />
                                    <span>Manifest PDF</span>
                                  </a>
                                )}
                              </>
                            );
                          }
                          if (isInTransit) {
                            return (
                              <div className="space-y-1">
                                <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-medium ${deliveryToday ? 'bg-[#EAF7EE] text-[#0B7D3E] border border-[#b9e6c9]' : 'bg-neutral-100 text-neutral-800'}`}>
                                  <span>{deliveryToday ? 'OUT FOR DELIVERY TODAY' : (ship?.currentStatus || 'IN TRANSIT')}</span>
                                </div>
                                {currentHubLabel && (
                                  <p className="text-[11.5px] font-medium text-[#111111] truncate" title={currentHubLabel}>
                                    {currentHubLabel}
                                  </p>
                                )}
                                {latestActivityLabel && (
                                  <p className="text-[10.5px] text-neutral-500 truncate" title={latestActivityLabel}>
                                    {latestActivityLabel}
                                  </p>
                                )}
                                {edd && (
                                  <p className="text-[10.5px] text-neutral-700">
                                    ETA: {formatScheduleDateLabel(edd)}
                                  </p>
                                )}
                              </div>
                            );
                          }
                          if (isDelivered) {
                            return (
                              <div className="space-y-0.5">
                                <p className="text-[11.5px] font-medium text-[#0B7D3E]">Delivered to Customer</p>
                                {currentHubLabel && (
                                  <p className="text-[10.5px] text-neutral-500 truncate">{currentHubLabel}</p>
                                )}
                              </div>
                            );
                          }
                          if (isRto) {
                            return (
                              <div className="space-y-0.5">
                                <p className="text-[11.5px] font-medium text-neutral-700">{ship?.currentStatus || 'RTO Return'}</p>
                                {currentHubLabel && (
                                  <p className="text-[10.5px] text-neutral-500 truncate">{currentHubLabel}</p>
                                )}
                              </div>
                            );
                          }
                          return (
                            <div className="space-y-1">
                              <span className="text-[11.5px] font-medium text-neutral-800 block">
                                {isPreOrderPending ? 'Pre-Order • Hold for Stock' : isReadyToShip ? 'Waybill Ready • Schedule Pickup' : 'Ready for Delhivery Dispatch'}
                              </span>
                              <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded border border-neutral-200 w-fit">
                                <button
                                  type="button"
                                  disabled={actionLoading === `hub_${ord.orderId}`}
                                  onClick={(e) => handleSwitchPickupHub(ord.orderId, 'patna', e)}
                                  className={`px-1.5 py-0.5 text-[10px] rounded font-semibold transition-all cursor-pointer ${
                                    (!ord.pickupLocation || ord.pickupLocation === 'patna')
                                      ? 'bg-black text-white shadow-2xs'
                                      : 'text-neutral-600 hover:text-black'
                                  }`}
                                >
                                  Patna Hub
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading === `hub_${ord.orderId}`}
                                  onClick={(e) => handleSwitchPickupHub(ord.orderId, 'gaya', e)}
                                  className={`px-1.5 py-0.5 text-[10px] rounded font-semibold transition-all cursor-pointer ${
                                    ord.pickupLocation === 'gaya'
                                      ? 'bg-black text-white shadow-2xs'
                                      : 'text-neutral-600 hover:text-black'
                                  }`}
                                >
                                  Gaya Hub
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* 8. Single Canonical Status Badge */}
                      <div className="flex items-center">
                        {isNew && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-neutral-100 text-neutral-800 border border-neutral-300 whitespace-nowrap shrink-0">
                            NEW
                          </span>
                        )}
                        {isPreOrderPending && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium  text-amber-800 border border-amber-300 whitespace-nowrap shrink-0">
                            PRE-ORDER
                          </span>
                        )}
                        {isHold && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium  text-amber-800 border border-amber-300 whitespace-nowrap shrink-0">
                            HOLD
                          </span>
                        )}
                        {isReadyToShip && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-neutral-100 text-neutral-800 border border-neutral-300 whitespace-nowrap shrink-0">
                            PACKING
                          </span>
                        )}
                        {isPickup && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-neutral-100 text-neutral-800 border border-neutral-300 whitespace-nowrap shrink-0">
                            {pickupToday ? 'PICKUP TODAY' : 'PICKUP'}
                          </span>
                        )}
                        {isInTransit && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-neutral-100 text-neutral-800 border border-neutral-300 whitespace-nowrap shrink-0">
                            IN TRANSIT
                          </span>
                        )}
                        {isDelivered && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded whitespace-nowrap shrink-0">
                            DELIVERED
                          </span>
                        )}
                        {isRto && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-300 whitespace-nowrap shrink-0">
                            RTO
                          </span>
                        )}
                        {isCancelled && (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap shrink-0">
                            CANCELLED
                          </span>
                        )}
                      </div>

                      {/* 9. Action Buttons (1 Clean Primary Button + Compact Popover Menu) */}
                      <div className="flex items-center justify-end gap-1.5 relative">
                        {isCancelled ? (
                          <span className="px-2 py-1 text-[11.5px] font-medium text-neutral-400 select-none">
                            Cancelled
                          </span>
                        ) : isPreOrderPending ? (
                          <button
                            type="button"
                            disabled={actionLoading === ord.orderId}
                            onClick={(e) => handleReleasePreOrder(ord.orderId, e)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#111111] hover:bg-black active:scale-[0.98] text-white text-[11.5px] font-medium transition-all shadow-xs flex items-center justify-center whitespace-nowrap cursor-pointer"
                            title="Move pre-order to Ready to Ship"
                          >
                            {actionLoading === ord.orderId ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                            ) : (
                              <span>Ready to Ship</span>
                            )}
                          </button>
                        ) : isNew ? (
                          <button
                            type="button"
                            disabled={actionLoading === ord.orderId}
                            onClick={(e) => handleShipNow(ord.orderId, e)}
                            className="px-3 py-1.5 rounded-lg bg-[#111111] hover:bg-black active:scale-[0.98] text-white text-[11.5px] font-medium transition-all shadow-xs flex items-center justify-center whitespace-nowrap cursor-pointer"
                            title="1-Click: Delhivery Waybill + Pickup + Label"
                          >
                            {actionLoading === ord.orderId ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                            ) : (
                              <span>Ship Now</span>
                            )}
                          </button>
                        ) : isHold ? (
                          <button
                            type="button"
                            disabled={actionLoading === ord.orderId}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveToOnHold(ord);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 hover:border-[#111111] text-[#111111] text-[11.5px] font-medium transition-all shadow-xs flex items-center justify-center whitespace-nowrap cursor-pointer"
                          >
                            <span>Unhold</span>
                          </button>
                        ) : isReadyToShip ? (
                          <button
                            type="button"
                            disabled={actionLoading === ord.orderId}
                            onClick={(e) => handleRequestPickup(ord.orderId, e)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#111111] hover:bg-black active:scale-[0.98] text-white text-[11.5px] font-medium transition-all shadow-xs flex items-center justify-center whitespace-nowrap cursor-pointer"
                          >
                            {actionLoading === ord.orderId ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                            ) : (
                              <span>Schedule Pickup</span>
                            )}
                          </button>
                        ) : isPickup ? (
                          (ord.delhivery?.labelUrl || ord.shiprocket?.labelUrl) ? (
                            <a
                              href={`/api/orders/${encodeURIComponent(ord.orderId)}/label`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="px-2.5 py-1.5 rounded-lg bg-[#111111] hover:bg-black text-white text-[11.5px] font-medium transition-all shadow-xs flex items-center gap-1 justify-center whitespace-nowrap cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 shrink-0" />
                              <span>Print Label</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled={actionLoading === ord.orderId}
                              onClick={(e) => handleGenerateLabel(ord.orderId, e)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#111111] hover:bg-black text-white text-[11.5px] font-medium transition-all shadow-xs flex items-center gap-1 justify-center whitespace-nowrap cursor-pointer"
                            >
                              {actionLoading === ord.orderId ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                              ) : (
                                <>
                                  <Printer className="w-3.5 h-3.5 shrink-0" />
                                  <span>Print Label</span>
                                </>
                              )}
                            </button>
                          )
                        ) : isInTransit ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(ord);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-[#111111] text-[11.5px] font-medium transition-all border border-neutral-300 flex items-center justify-center whitespace-nowrap cursor-pointer"
                          >
                            Track Live
                          </button>
                        ) : null}

                        {/* Three-Dot Popover Menu */}
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setOpenDropdownId(openDropdownId === ord.orderId ? null : ord.orderId)}
                            className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#111111] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openDropdownId === ord.orderId && (
                            <div className="absolute right-0 top-8 z-50 w-64 bg-white rounded-xl shadow-2xl border border-neutral-200 py-1.5 text-[13px] animate-dropdown select-none">

                              {getOrderWaybill(ord) && (
                                <a
                                  href={`/api/orders/${encodeURIComponent(ord.orderId)}/label`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setOpenDropdownId(null)}
                                  className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center gap-2 text-[#111111] font-medium cursor-pointer transition-colors"
                                >
                                  <Printer className="w-3.5 h-3.5 text-neutral-600" />
                                  <span>Print Delhivery Label</span>
                                </a>
                              )}

                              {/* 1. Download Invoice */}
                              <button
                                type="button"
                                onClick={() => {
                                  handleDownloadInvoice(ord);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center justify-between text-[#111111] font-medium cursor-pointer transition-colors"
                              >
                                <span>Download Invoice</span>
                                <span className="text-[12px] text-neutral-400 font-normal">Option + Shift + I</span>
                              </button>

                              {/* 2. Edit Order */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrder(ord);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center justify-between text-[#111111] font-medium cursor-pointer transition-colors"
                              >
                                <span>View Tracking & Edit</span>
                                <span className="text-[12px] text-neutral-400 font-normal">Option + Shift + E</span>
                              </button>

                              <div className="border-t border-neutral-200 my-1 mx-3" />

                              {/* 3. Add Order Tag */}
                              <button
                                type="button"
                                onClick={() => {
                                  handleAddOrderTag(ord);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center text-[#111111] font-medium cursor-pointer transition-colors"
                              >
                                <span>Add Order Tag</span>
                              </button>

                              {/* 6. Clone Order */}
                              <button
                                type="button"
                                onClick={() => {
                                  handleCloneOrder(ord);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center text-[#111111] font-medium cursor-pointer transition-colors"
                              >
                                <span>Clone Order</span>
                              </button>

                              {/* 7. Move to On Hold */}
                              <button
                                type="button"
                                onClick={() => {
                                  handleMoveToOnHold(ord);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center justify-between text-[#111111] font-medium cursor-pointer transition-colors"
                              >
                                <span>{ord.fulfillmentStatus === 'on_hold' ? 'Remove from On Hold' : 'Move to On Hold'}</span>
                              </button>

                              {/* 8. Cancel & Replace Shipment */}
                              {Boolean(getOrderWaybill(ord)) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenDropdownId(null);
                                    handleReplaceShipment(ord);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center justify-between text-amber-900 font-medium cursor-pointer transition-colors"
                                >
                                  <div className="flex items-center gap-2">
                                    <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                                    <span>Replace Waybill (Delhivery)</span>
                                  </div>
                                </button>
                              )}

                              {/* 9. Cancel / Restore Order */}
                              {ord.fulfillmentStatus !== 'cancelled' ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateStatus(ord.orderId, 'cancelled');
                                    setOpenDropdownId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-rose-50 flex items-center text-[#e53935] font-medium cursor-pointer transition-colors"
                                >
                                  <span>Cancel Order</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateStatus(ord.orderId, 'new');
                                    setOpenDropdownId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-neutral-50 flex items-center text-neutral-700 font-medium cursor-pointer transition-colors"
                                >
                                  <span>Restore Order</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-20 text-center bg-white border-b border-neutral-200 min-w-[1340px] w-full">
                <Box className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                <h3 className="text-[15px] font-bold text-[#111111]">No orders in this tab</h3>
                <p className="text-[13px] text-neutral-400 mt-1 max-w-sm mx-auto">
                  No orders match your filter.
                </p>
              </div>
            )}

          </div>

          {/* 6. WORKING PAGINATION FOOTER PINNED AT VIEWPORT BOTTOM */}
          <div className="mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 pb-4 border-t border-neutral-200 text-[13px] text-neutral-600 bg-transparent">
            <div className="flex items-center gap-2">
              <span>Items per page:</span>
              <div className="relative inline-block">
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none border border-neutral-300 bg-white rounded-md px-3 py-1 pr-7 text-[12.5px] font-medium text-neutral-800 cursor-pointer shadow-2xs outline-none focus:border-[#111111]"
                >
                  <option value={10}>10 Orders</option>
                  <option value={15}>15 Orders</option>
                  <option value={25}>25 Orders</option>
                  <option value={50}>50 Orders</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 px-3 py-1 rounded-md border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>PREV</span>
              </button>

              <span className="w-8 h-8 rounded-md bg-[#111111] text-white flex items-center justify-center font-bold text-[13px]">
                {currentPage}
              </span>

              <span className="text-neutral-400 text-xs">of {totalPages}</span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex items-center gap-1 px-3 py-1 rounded-md border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>NEXT</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* 7. REMADE LUXURY SLIDE-OUT ORDER DRAWER (VIEW & EDIT) */}
      {selectedOrder && editForm && (
        <div className="fixed inset-0 z-[120] overflow-hidden flex items-center justify-end">
          <div
            className="fixed inset-0 bg-black/60 animate-modal-backdrop backdrop-blur-[2px]"
            onClick={() => setSelectedOrder(null)}
          />

          <div className="relative w-full max-w-[620px] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden animate-drawer-right">
            {/* Header */}
            <div className="px-3.5 sm:px-6 py-2.5 sm:py-3.5 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] sm:text-[17px] font-bold text-[#111111] tracking-tight">
                    {selectedOrder.orderId}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(selectedOrder.orderId);
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold text-neutral-500 hover:text-black transition-colors cursor-pointer"
                    title="Copy Order ID"
                  >
                  
                    {copiedId ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-neutral-400" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                 
                </div>
                   {isOrderPreOrder(selectedOrder) && (
                    <span className=" rounded text-[9.5px] sm:text-[10px] font-semibold  text-amber-800  ">
                      Pre-Order
                    </span>
                  )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full  hover:bg-neutral-200 flex items-center justify-center text-neutral-700 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Quick Status Control Bar */}
            <div className="px-3.5 sm:px-6 py-2 sm:py-2.5 bg-neutral-50/90 border-b border-neutral-200 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] sm:text-[11px] font-bold tracking-wider text-neutral-500">
                  Status:
                </span>
                <select
                  value={editForm.fulfillmentStatus}
                  onChange={(e) => setEditForm({ ...editForm, fulfillmentStatus: e.target.value })}
                  className="text-[11px] sm:text-[11.5px] font-bold px-2 sm:px-2.5 py-1 rounded-md border border-neutral-300 bg-white text-[#111111] focus:border-[#111111] focus:outline-none cursor-pointer uppercase tracking-tight shadow-2xs"
                >
                  <option value="new">NEW</option>
                  <option value="pre_order">PRE-ORDER</option>
                  <option value="ready_to_ship">READY TO SHIP</option>
                  <option value="on_hold">HOLD</option>
                  <option value="pickup_scheduled">PICKUP & MANIFESTED</option>
                  <option value="in_transit">IN TRANSIT</option>
                  <option value="delivered">DELIVERED</option>
                  <option value="rto">RTO</option>
                  <option value="cancelled">CANCELLED</option>
                </select>
              </div>
           
            </div>

            {/* Scrollable Body */}
            <div className="p-0 space-y-2 sm:space-y-4 flex-1 overflow-y-auto bg-neutral-100/70">

              {/* 1. Ordered Items Card */}
              <div className="p-3 sm:p-4 bg-white">
                <div className="flex items-center justify-between pb-1.5 border-b border-neutral-100">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                    <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                      Ordered Items ({editForm.items?.length || 0})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddProductModal((prev) => !prev);
                      if (!showAddProductModal && catalogProducts.length > 0 && !selectedCatalogProduct) {
                        setSelectedCatalogProduct(catalogProducts[0]);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md bg-[#111111] hover:bg-black text-white text-[10.5px] sm:text-[11px] font-semibold transition-all cursor-pointer shadow-xs"
                  >
                    {showAddProductModal ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    <span>{showAddProductModal ? 'Close' : 'Add Product'}</span>
                  </button>
                </div>

                {/* Animated Product Selector Sliding Container (Smooth Open & Close) */}
                <div
                  style={{ gridTemplateRows: showAddProductModal ? '1fr' : '0fr' }}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    showAddProductModal ? 'opacity-100 mt-3' : 'opacity-0 pointer-events-none mt-0'
                  }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <div
                      className={`pb-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        showAddProductModal ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                      }`}
                    >
                      <div className="p-3 bg-white border border-[#e5e5e5] rounded-[12px] shadow-sm space-y-3">
                        {/* Search Bar */}
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={productPickerSearch}
                            onChange={(e) => setProductPickerSearch(e.target.value)}
                            placeholder="Search by name, SKU, price, category..."
                            className="w-full h-8.5 pl-8.5 pr-8 rounded-[8px] border border-[#e5e5e5] bg-white text-[12px] text-[#111111] placeholder:text-[#8d8d8d] outline-none focus:border-[#111111] transition-colors"
                          />
                          {productPickerSearch && (
                            <button
                              type="button"
                              onClick={() => setProductPickerSearch('')}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 text-[14px] leading-none cursor-pointer"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        {/* Products Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[290px] overflow-y-auto pr-0.5">
                          {(() => {
                            const q = productPickerSearch.trim().toLowerCase();
                            const filtered = catalogProducts.filter((p) => {
                              if (!q) return true;
                              return (
                                (p.name || p.title || '').toLowerCase().includes(q) ||
                                (p.sku || '').toLowerCase().includes(q) ||
                                (p.category || '').toLowerCase().includes(q) ||
                                (p.color || '').toLowerCase().includes(q) ||
                                String(p.priceNumber || '').includes(q)
                              );
                            });

                            if (filtered.length === 0) {
                              return (
                                <div className="col-span-full py-6 text-center text-[12px] text-neutral-400">
                                  No products match &quot;{productPickerSearch}&quot;
                                </div>
                              );
                            }

                            return filtered.map((p) => {
                              const pId = p.id || p._id || p.slug;
                              const isSelected =
                                selectedCatalogProduct &&
                                (selectedCatalogProduct.id === pId ||
                                  selectedCatalogProduct._id === pId ||
                                  selectedCatalogProduct.slug === pId);

                              const imgSrc = p.image || (p.gallery && p.gallery[0]);

                              return (
                                <button
                                  key={pId}
                                  type="button"
                                  onClick={() => setSelectedCatalogProduct(p)}
                                  className={`flex items-stretch rounded-[10px] text-left cursor-pointer transition-colors overflow-hidden ${isSelected
                                    ? 'bg-[#ebebeb] text-white border-[#111111]'
                                    : 'bg-white text-[#111111] border-[#e5e5e5] hover:border-[#111111]'
                                    }`}
                                >
                                  <div className="w-16 self-stretch shrink-0  flex items-center justify-center overflow-hidden">
                                    {imgSrc ? (
                                      <img
                                        src={imgSrc}
                                        alt={p.name || p.title}
                                        className="w-full h-full object-cover block"
                                      />
                                    ) : (
                                      <Package className="w-4 h-4 text-neutral-400" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1 px-2  flex items-center justify-between gap-">
                                    <div className="min-w-0 flex-1">
                                      <span
                                        className={`text-[12.5px] font-medium truncate block ${isSelected ? 'text-black' : 'text-[#000000]'
                                          }`}
                                      >
                                        {p.name || p.title}
                                      </span>
                                      <div
                                        className={`flex items-center gap-1.5 text-[11px] mt-0.5 flex-wrap ${isSelected ? 'text-[#707072]' : 'text-[#707072]'
                                          }`}
                                      >
                                        <span>₹{(p.priceNumber || p.price || 1299).toLocaleString('en-IN')}</span>
                                        {(p.sku || p.id) && (
                                          <>
                                            <span>•</span>
                                            <span className={isSelected ? 'text-black font-medium' : 'text-neutral-700 font-medium'}>
                                              {p.sku || p.id}
                                            </span>
                                          </>
                                        )}
                                        {p.category && (
                                          <>
                                            <span>•</span>
                                            <span className={`capitalize ${isSelected ? 'text-neutral-700' : 'text-neutral-500'}`}>
                                              {p.category}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    {isSelected ? (
                                      <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 text-black stroke-[3.5]" />
                                      </div>
                                    ) : (
                                      <span className="text-[11px] font-medium text-[#707072] shrink-0">
                                        Select
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            });
                          })()}
                        </div>

                        {/* Bottom Action Bar: Size, Quantity & Add to Order */}
                        <div className="pt-2.5 border-t border-[#e5e5e5] flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[11px] text-[#707072] shrink-0 font-medium">Selected:</span>
                            <span className="text-[12px] font-bold text-[#111111] truncate max-w-[140px] sm:max-w-[200px]">
                              {selectedCatalogProduct ? (selectedCatalogProduct.name || selectedCatalogProduct.title) : 'Click product to select'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] font-medium text-[#707072]">Size:</span>
                              <select
                                value={newProductSize}
                                onChange={(e) => setNewProductSize(e.target.value)}
                                className="h-7 px-1.5 rounded-md border border-[#e5e5e5] bg-white text-[11.5px] font-semibold text-[#111111] focus:border-[#111111] outline-none cursor-pointer"
                              >
                                {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((sz) => (
                                  <option key={sz} value={sz}>{sz}</option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-center gap-1">
                              <span className="text-[11px] font-medium text-[#707072]">Qty:</span>
                              <input
                                type="number"
                                min="1"
                                max="10"
                                value={newProductQty}
                                onChange={(e) => setNewProductQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-10 h-7 text-center rounded-md border border-[#e5e5e5] bg-white text-[11.5px] font-semibold text-[#111111] focus:border-[#111111] outline-none"
                              />
                            </div>

                            <button
                              type="button"
                              disabled={!selectedCatalogProduct}
                              onClick={handleAddProductToOrder}
                              className={`h-7 px-3 rounded-md text-[11.5px] font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${selectedCatalogProduct
                                ? 'bg-[#111111] hover:bg-black text-white shadow-xs'
                                : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                                }`}
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add to Order</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 sm:mt-3 space-y-2.5 sm:space-y-3">
                  {editForm.items?.map((item, idx) => {
                    const productUrl = getStorefrontProductUrl(item);
                    return (
                    <div key={idx} className="flex items-stretch gap-2.5 sm:gap-3">
                      {productUrl ? (
                        <a
                          href={productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-16 sm:w-20 self-stretch rounded-md shrink-0 overflow-hidden flex items-center justify-center bg-neutral-50 hover:opacity-90 transition-opacity"
                          title={`Open ${item.name || 'product'} on store`}
                        >
                          <img
                            src={item.image || '/placeholder-product.png'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </a>
                      ) : (
                        <div className="w-16 sm:w-20 self-stretch rounded-md shrink-0 overflow-hidden flex items-center justify-center bg-neutral-50">
                          <img
                            src={item.image || '/placeholder-product.png'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {productUrl ? (
                            <a
                              href={productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-[12px] sm:text-[13px] text-[#111111] leading-snug hover:underline inline-flex items-center gap-1"
                              title={`Open ${item.name || 'product'} on store`}
                            >
                              <span>{item.name || 'Aesthetx Ways Item'}</span>
                              <ExternalLink className="w-3 h-3 text-neutral-400 shrink-0" />
                            </a>
                          ) : (
                            <p className="font-bold text-[12px] sm:text-[13px] text-[#111111] leading-snug">
                              {item.name || 'Aesthetx Ways Item'}
                            </p>
                          )}
                     
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-neutral-500 font-mono truncate">
                          SKU: {item.sku || item.id || 'aw-item'}
                        </p>
                        <div className="flex items-center gap-2 sm:gap-3 pt-1">
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            <span className="text-[10.5px] sm:text-[11px] font-semibold text-neutral-500">Size:</span>
                            <select
                              value={item.size || 'M'}
                              onChange={(e) => {
                                const newItems = [...editForm.items];
                                newItems[idx] = { ...newItems[idx], size: e.target.value };
                                setEditForm({ ...editForm, items: newItems });
                              }}
                              className="text-[11px] sm:text-[11.5px] font-bold bg-white border border-neutral-300 rounded px-1.5 sm:px-2 py-0.5 focus:border-[#111111] focus:outline-none"
                            >
                              {Array.from(new Set(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', item.size].filter(Boolean))).map((sz) => (
                                <option key={sz} value={sz}>{sz}</option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center gap-1 sm:gap-1.5">
                            <span className="text-[10.5px] sm:text-[11px] font-semibold text-neutral-500">Qty:</span>
                            <input
                              type="number"
                              min="1"
                              max="10"
                              value={item.quantity || 1}
                              onChange={(e) => {
                                const newItems = [...editForm.items];
                                const q = Math.max(1, parseInt(e.target.value, 10) || 1);
                                newItems[idx] = { ...newItems[idx], quantity: q };
                                const totals = computeOrderTotals(newItems, editForm.discount);
                                setEditForm({
                                  ...editForm,
                                  items: newItems,
                                  itemsSubtotal: totals.itemsSubtotal,
                                  shippingFee: totals.shippingFee,
                                  totalAmount: totals.totalAmount,
                                  advancePaid:
                                    editForm.paymentMethod === 'prepaid' && editForm.paymentStatus === 'PAID'
                                      ? totals.totalAmount
                                      : editForm.advancePaid,
                                });
                              }}
                              className="w-10 sm:w-12 text-[11px] sm:text-[11.5px] font-bold text-center bg-white border border-neutral-300 rounded px-1 py-0.5 focus:border-[#111111] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end justify-between self-stretch shrink-0">
                        <div>
                          <span className="font-bold text-[12.5px] sm:text-[13.5px] text-[#111111] block">
                            ₹ {((item.priceNumber || 1299) * (item.quantity || 1)).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] sm:text-[10.5px] text-neutral-400 block">
                            ₹ {(item.priceNumber || 1299).toLocaleString('en-IN')} each
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveProductFromOrder(idx)}
                          className="p-1.5 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete product from order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Customer Information Card */}
              <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3.5">
                <div className="flex items-center gap-1.5 sm:gap-2 pb-1 border-b border-neutral-100">
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                  <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                    Customer Information
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-0.5">
                  <FloatingInput
                    label="Customer Name"
                    value={editForm.customerName}
                    onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                  />
                  <FloatingInput
                    label="Phone Number"
                    prefix="+91"
                    value={editForm.customerMobile}
                    onChange={(e) => setEditForm({ ...editForm, customerMobile: e.target.value })}
                  />
                </div>

                <FloatingInput
                  label="Email Address"
                  type="email"
                  value={editForm.customerEmail}
                  onChange={(e) => setEditForm({ ...editForm, customerEmail: e.target.value })}
                />
              </div>

              {/* 3. Shipping Address Card */}
              <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3.5">
                <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                    <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                      Delivery Address
                    </span>
                  </div>
                  <AddressScorePieChart
                    score={getOrderShipping(selectedOrder)?.addressScore}
                    category={getOrderShipping(selectedOrder)?.addressCategory}
                    risk={getOrderShipping(selectedOrder)?.addressRisk}
                    address={selectedOrder.customer?.address}
                  />
                </div>

                <div className="pt-0.5 space-y-2.5 sm:space-y-3">
                  <FloatingInput
                    label="Flat / House No / Building"
                    value={editForm.houseNo}
                    onChange={(e) => setEditForm({ ...editForm, houseNo: e.target.value })}
                  />

                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <FloatingInput
                      label="Street / Area / Colony"
                      value={editForm.street}
                      onChange={(e) => setEditForm({ ...editForm, street: e.target.value })}
                    />
                    <FloatingInput
                      label="Landmark"
                      value={editForm.landmark}
                      onChange={(e) => setEditForm({ ...editForm, landmark: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <FloatingInput
                      label="City"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    />
                    <FloatingInput
                      label="State"
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                    />
                    <FloatingInput
                      label="PIN Code"
                      value={editForm.pincode}
                      onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* 4. Payment & Billing Card */}
              <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-neutral-100 flex-wrap">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                    <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                      Payment & Bill Summary
                    </span>
                  </div>
                  {/* Gateway Mode Badge */}
                  {selectedOrder.payment?.gatewayMode === 'live' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-50 text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Razorpay Production
                    </span>
                  ) : selectedOrder.payment?.gatewayMode === 'test' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold  text-amber-700">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      Razorpay Test Mode (₹0 Collected)
                    </span>
                  ) : selectedOrder.payment?.method === 'full_cod' || selectedOrder.payment?.method === 'cod' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg--100 text-neutral-800 ">
                      Cash on Delivery
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold b text-neutral-600">
                      {selectedOrder.payment?.gateway || 'Online Gateway'}
                    </span>
                  )}
                </div>

                {/* COD Remittance Panel (when delivered & COD) */}
                {(getOrderStage(selectedOrder) === 'delivered') &&
                  isCodOrder(selectedOrder) && (() => {
                    const rem = getRemittanceInfo(selectedOrder);
                    const codAmt = getOrderCodAmount(selectedOrder);
                    const courier = getOrderCourier(selectedOrder);
                    const isEditingThisUtr = editingUtrOrderId === selectedOrder.orderId;
                    return (
                      <div className="p-3.5 rounded-lg bg-[#f4f4f4] border border-neutral-200/80 space-y-2 text-[12px]">
                        <div className="flex items-center justify-between pb-1.5 border-b border-neutral-200">
                          <span className="text-[11px] font-medium tracking-wider text-neutral-700">
                            Delhivery COD Remittance
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-[10.5px] font-medium ${
                              rem.isRemitted ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-800'
                            }`}>
                              {rem.isRemitted ? 'REMITTED' : '48H SCHEDULED'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingThisUtr) {
                                  setEditingUtrOrderId(null);
                                } else {
                                  setEditingUtrOrderId(selectedOrder.orderId);
                                  setUtrForm({
                                    utr: rem.utr || '',
                                    remittanceNumber: rem.remittanceNumber || '',
                                    remittanceDate: new Date().toISOString().slice(0, 10),
                                    remittedAmount: String(codAmt || ''),
                                  });
                                }
                              }}
                              className="text-[10.5px] font-medium text-[#111111] underline hover:opacity-75 cursor-pointer"
                            >
                              {isEditingThisUtr ? 'Cancel' : (rem.isRemitted ? 'Edit UTR' : 'Record UTR')}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11.5px] pt-1">
                          <div>
                            <span className="text-neutral-500 font-normal block">{rem.label}</span>
                            <span className="font-medium text-[#111111] mt-0.5 block">{rem.value}</span>
                            {rem.remittanceNumber && (
                              <span className="text-[10.5px] text-neutral-500 font-normal mt-0.5 block">Batch: {rem.remittanceNumber}</span>
                            )}
                            {rem.dateText && (
                              <span className="text-[10.5px] text-neutral-500 font-normal mt-0.5 block">Processed: {rem.dateText}</span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-neutral-500 font-normal block">Remittance Amount</span>
                            <span className="font-medium text-[#111111] mt-0.5 block">
                              ₹ {Number(codAmt).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            {courier && (
                              <span className="text-[10.5px] text-neutral-500 font-normal mt-0.5 block">
                                via {courier}
                              </span>
                            )}
                          </div>
                        </div>

                        {isEditingThisUtr && (
                          <div className="pt-2 border-t border-neutral-200 grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Bank Transaction ID (UTR)*"
                              value={utrForm.utr}
                              onChange={(e) => setUtrForm((p) => ({ ...p, utr: e.target.value }))}
                              className="col-span-2 px-2.5 py-1.5 rounded bg-white border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                            />
                            <input
                              type="text"
                              placeholder="Remittance # (optional)"
                              value={utrForm.remittanceNumber}
                              onChange={(e) => setUtrForm((p) => ({ ...p, remittanceNumber: e.target.value }))}
                              className="px-2.5 py-1.5 rounded bg-white border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                            />
                            <input
                              type="date"
                              value={utrForm.remittanceDate}
                              onChange={(e) => setUtrForm((p) => ({ ...p, remittanceDate: e.target.value }))}
                              className="px-2.5 py-1.5 rounded bg-white border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                            />
                            <button
                              type="button"
                              disabled={savingUtr}
                              onClick={() => handleSaveManualUtr(selectedOrder.orderId, codAmt)}
                              className="col-span-2 py-1.5 rounded bg-[#111111] hover:bg-black text-white text-[11.5px] font-medium cursor-pointer disabled:opacity-50"
                            >
                              {savingUtr ? 'Saving...' : 'Save Remittance UTR'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                {/* Gateway Metadata Strip */}
                {(selectedOrder.payment?.razorpayPaymentId || selectedOrder.payment?.razorpayOrderId) && (
                  <div className=" space-y-1.5 sm:space-y-2 text-[11px] sm:text-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] sm:text-[11px] font-semibold text-neutral-500 shrink-0">Payment ID:</span>
                      {selectedOrder.payment?.razorpayPaymentId ? (
                        <div className="flex items-center gap-1 min-w-0">
                          <code className="px-1.5 py-0.5 rounded bg-white font-mono text-[10px] sm:text-[11px] text-[#111111] font-semibold truncate">
                            {selectedOrder.payment.razorpayPaymentId}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(selectedOrder.payment.razorpayPaymentId);
                              setCopiedPaymentId(true);
                              setTimeout(() => setCopiedPaymentId(false), 2000);
                            }}
                            className="p-1 text-neutral-500 hover:text-black transition-colors cursor-pointer shrink-0"
                            title="Copy Payment ID"
                          >
                            {copiedPaymentId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-neutral-400 italic">Not generated</span>
                      )}
                    </div>

                    {selectedOrder.payment?.razorpayOrderId && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] sm:text-[11px] font-semibold text-neutral-500 shrink-0">Razorpay Order:</span>
                        <code className="px-1.5 py-0.5 rounded bg-white  font-mono text-[10px] sm:text-[11px] text-neutral-700 truncate">
                          {selectedOrder.payment.razorpayOrderId}
                        </code>
                      </div>
                    )}

                    {selectedOrder.payment?.acquirerRrn && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] sm:text-[11px] font-semibold text-neutral-500 shrink-0">Bank Ref (RRN):</span>
                        <span className="font-semibold text-neutral-800 font-mono text-[10px] sm:text-[11px] truncate">
                          {selectedOrder.payment.acquirerRrn}
                        </span>
                      </div>
                    )}

                    {/* Recheck Action Button */}
                    <div className="pt-2 flex items-center justify-between gap-2 border-t border-neutral-200/60">
                      <button
                        type="button"
                        disabled={recheckingPayment}
                        onClick={() => handleRecheckPayment(selectedOrder.orderId)}
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md bg-white border border-neutral-300 hover:border-black text-[10.5px] sm:text-[11.5px] font-semibold text-[#111111] shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-neutral-600 ${recheckingPayment ? 'animate-spin' : ''}`} />
                        <span>{recheckingPayment ? 'Checking...' : 'Recheck Razorpay'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowPaymentDiff((prev) => !prev)}
                        className="text-[10.5px] sm:text-[11.5px] font-semibold text-neutral-600 hover:text-black underline underline-offset-2 transition-colors cursor-pointer"
                      >
                        {showPaymentDiff ? 'Hide Diff View' : 'Show Diff View'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Diff View / Payment Audit Panel */}
                {showPaymentDiff && (
                  <div className="p-2.5 sm:p-3.5 rounded-xl bg-neutral-50/90 border border-neutral-200/90 space-y-2.5 sm:space-y-3 text-[11px] sm:text-[12px] text-[#111111] animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-neutral-200/70 pb-2">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#111111]" />
                        <span className="font-bold text-[10.5px] sm:text-[11.5px] tracking-wider text-neutral-800">
                          Payment Verification Diff Audit
                        </span>
                      </div>
                      <span className={`text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded  ${paymentDiffData?.gatewayMode === 'live'
                          ? 'bg--50 text-emerald-700 -emerald-200'
                          : 'bg--50 text-amber-700 -amber-200'
                        }`}>
                        {paymentDiffData?.gatewayMode ? `${paymentDiffData.gatewayMode.toUpperCase()} GATEWAY` : 'RAZORPAY GATEWAY'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 text-[11.5px]">
                      <div className="p-2.5 rounded-lg ">
                        <span className="text-neutral-500 block text-[10px]   font-semibold">Expected</span>
                        <p className="font-bold text-[#111111] text-[13.5px] mt-0.5">
                          ₹ {(paymentDiffData?.amounts?.databaseExpected || editForm.advancePaid || editForm.totalAmount).toLocaleString('en-IN')}
                        </p>
                        <span className="text-[10.5px] text-neutral-500">Status: {editForm.paymentStatus}</span>
                      </div>

                      <div className="p-2.5 rounded-lg">
                        <span className="text-neutral-500 block text-[10px]   font-semibold">Razorpay Collected</span>
                        <p className={`font-bold text-[13.5px] mt-0.5 ${paymentDiffData?.isCaptured ? 'text-emerald-700' : 'text-[#111111]'}`}>
                          {paymentDiffData?.amounts?.gatewayCollected !== undefined ? `₹ ${paymentDiffData.amounts.gatewayCollected.toLocaleString('en-IN')}` : 'Click Recheck'}
                        </p>
                        <span className="text-[10.5px] text-neutral-500">
                          Gateway: {paymentDiffData?.gatewayStatus || 'Awaiting Check'}
                        </span>
                      </div>
                    </div>

                   


                    {paymentDiffData?.netSettlement && (
                      <div className="text-[11px] text-neutral-600 flex items-center justify-between">
                        <span>Net Bank Settlement (Est):</span>
                        <span className="font-semibold text-[#111111]">₹ {paymentDiffData.netSettlement.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-0.5">
                  <FloatingSelect
                    label="Payment Method"
                    value={editForm.paymentMethod}
                    options={[
                      { value: 'partial_cod', label: 'Partial COD' },
                      { value: 'full_cod', label: 'Full COD (100% Cash on Delivery)' },
                      { value: 'prepaid', label: 'Prepaid (Razorpay / Online)' },
                    ]}
                    onSelect={(val) => handlePaymentMethodChange(val)}
                  />

                  <FloatingSelect
                    label="Payment Status"
                    value={editForm.paymentStatus}
                    options={[
                      { value: 'PARTIALLY_PAID', label: 'PARTIALLY PAID (Advance Received)' },
                      { value: 'PAID', label: 'PAID (Full Amount)' },
                      { value: 'PENDING', label: 'PENDING (Payment Due)' },
                      { value: 'FAILED', label: 'FAILED' },
                    ]}
                    onSelect={(val) => setEditForm({ ...editForm, paymentStatus: val })}
                  />
                </div>

                <div className="pt-2 border-t border-neutral-100 space-y-2 sm:space-y-2.5 text-[11.5px] sm:text-[12.5px]">
                  <div className="flex items-center justify-between text-neutral-600">
                    <span>Items Subtotal</span>
                    <span className="font-medium text-[#111111]">
                      ₹ {(editForm.itemsSubtotal ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-neutral-600">
                    <span>Delivery Charge</span>
                    <div className="w-28 sm:w-36">
                      <FloatingInput
                        label="Delivery"
                        prefix="₹"
                        type="number"
                        min="0"
                        value={editForm.shippingFee}
                        onChange={(e) => {
                          const nextShip = Math.max(0, Number(e.target.value) || 0);
                          const totals = computeOrderTotals(editForm.items, editForm.discount, nextShip);
                          setEditForm({
                            ...editForm,
                            shippingFee: totals.shippingFee,
                            totalAmount: totals.totalAmount,
                            advancePaid:
                              editForm.paymentMethod === 'prepaid' && editForm.paymentStatus === 'PAID'
                                ? totals.totalAmount
                                : editForm.advancePaid,
                          });
                        }}
                      />
                    </div>
                  </div>

                  {Number(editForm.discount) > 0 && (
                    <div className="flex items-center justify-between text-emerald-700">
                      <span>Discount</span>
                      <span>- ₹ {Number(editForm.discount).toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-neutral-600 pt-1 border-t border-neutral-100">
                    <span>Order Total</span>
                    <span className="font-semibold text-[#111111]">
                      ₹ {editForm.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-neutral-600">
                    <span>Advance Paid (Cut off)</span>
                    <div className="w-28 sm:w-36">
                      <FloatingInput
                        label="Advance Paid"
                        prefix="₹"
                        type="number"
                        min="0"
                        value={editForm.advancePaid}
                        onChange={(e) => setEditForm({ ...editForm, advancePaid: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-neutral-200 text-[#111111] font-bold text-[12.5px] sm:text-[13.5px]">
                    <span>Balance Due on Delivery (COD)</span>
                    <span>
                      ₹ {Math.max(0, editForm.totalAmount - (Number(editForm.advancePaid) || 0)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 5. Courier & Delhivery Logistics Card */}
              {(() => {
                const ship = getOrderShipping(selectedOrder);
                const courierName = getOrderCourier(selectedOrder) || 'Delhivery Surface Express';
                const waybill = getOrderWaybill(selectedOrder);
                const deliveryCost = selectedOrder.delhivery?.cost || selectedOrder.delhivery?.totalCost || selectedOrder.shiprocket?.rate || selectedOrder.shiprocket?.deliveryPrice;
                const zoneLabel = selectedOrder.delhivery?.zone;
                const activeHub = PICKUP_HUBS[selectedOrder.pickupLocation] || PICKUP_HUBS.patna;
                const stage = getOrderStage(selectedOrder);
                const stepIdx = stage === 'delivered' ? 4
                  : stage === 'in_transit' ? 3
                  : stage === 'pickups' ? 2
                  : stage === 'ready_to_ship' ? 1
                  : 0;
                const steps = ['Confirmed', 'Waybill / Boxed', 'Pickup', 'In Transit', 'Delivered'];
                const schedDate = selectedOrder.delhivery?.pickupScheduledDate || selectedOrder.delhivery?.pickupDate || selectedOrder.shiprocket?.pickupScheduledDate || selectedOrder.shiprocket?.pickupDate;
                const exReason = selectedOrder.delhivery?.pickupExceptionReason || selectedOrder.shiprocket?.pickupExceptionReason;
                const pickupToken = selectedOrder.delhivery?.pickupToken || selectedOrder.shiprocket?.pickupToken;
                const manifestUrl = selectedOrder.delhivery?.manifestUrl || selectedOrder.shiprocket?.manifestUrl;
                const labelUrl = selectedOrder.delhivery?.labelUrl || selectedOrder.shiprocket?.labelUrl;
                const activities = Array.isArray(ship?.activities) ? ship.activities : [];
                const edd = selectedOrder.delhivery?.edd || selectedOrder.shiprocket?.edd;

                return (
                  <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-1 border-b border-neutral-100 flex-wrap">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                        <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                          Logistics & Delhivery
                        </span>
                      </div>
                      <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded border border-neutral-200">
                        <button
                          type="button"
                          disabled={actionLoading === `hub_${selectedOrder.orderId}`}
                          onClick={(e) => handleSwitchPickupHub(selectedOrder.orderId, 'patna', e)}
                          className={`px-2 py-0.5 text-[10px] sm:text-[10.5px] rounded font-semibold transition-all cursor-pointer ${
                            (!selectedOrder.pickupLocation || selectedOrder.pickupLocation === 'patna')
                              ? 'bg-black text-white shadow-2xs'
                              : 'text-neutral-600 hover:text-black'
                          }`}
                        >
                          Patna Hub
                        </button>
                        <button
                          type="button"
                          disabled={actionLoading === `hub_${selectedOrder.orderId}`}
                          onClick={(e) => handleSwitchPickupHub(selectedOrder.orderId, 'gaya', e)}
                          className={`px-2 py-0.5 text-[10px] sm:text-[10.5px] rounded font-semibold transition-all cursor-pointer ${
                            selectedOrder.pickupLocation === 'gaya'
                              ? 'bg-black text-white shadow-2xs'
                              : 'text-neutral-600 hover:text-black'
                          }`}
                        >
                          Gaya Hub
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px] sm:text-[12.5px]">
                      <div className="col-span-2 sm:col-span-1 space-y-0.5">
                        <span className="text-[10px] sm:text-[10.5px] font-bold text-neutral-400 block">Courier</span>
                        <p className="font-semibold text-[#111111]">
                          {courierName}
                        </p>
                      </div>
                      <div className="  space-y-0.5">
                        <span className="text-[10px] sm:text-[10.5px] font-bold text-neutral-400 block">Waybill</span>
                        {waybill ? (
                          <a
                            href={`https://www.delhivery.com/track/package/${encodeURIComponent(waybill)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono font-bold text-[#111111] underline inline-flex items-center gap-1 hover:opacity-80 text-[11px] sm:text-[12px] max-w-full"
                          >
                            <span className="truncate">{waybill}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <p className="font-mono text-neutral-400 font-normal">Pending</p>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] sm:text-[10.5px] font-bold text-neutral-400 block">Delivery Cost</span>
                        <p className="font-mono font-semibold text-neutral-900 text-[11px] sm:text-[12px]">
                          {deliveryCost ? `₹${Number(deliveryCost).toFixed(2)}` : '—'}
                          {zoneLabel ? <span className="text-[10px] font-sans text-neutral-500 ml-1">(Zone {zoneLabel})</span> : null}
                        </p>
                      </div>
                    </div>


                    {/* Pickup details if scheduled or active */}
                    {stage === 'pickups' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          {hasOrderException(selectedOrder) ? (
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium  text-amber-800  ">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Status: Pickup Exception</span>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#EAF7EE] text-[#0B7D3E]">
                              <Truck className="w-3 h-3 text-[#0B7D3E]" />
                              <span>{isOrderPickupToday(selectedOrder) ? 'PICKUP TODAY' : 'PICKUP SCHEDULED'}</span>
                            </div>
                          )}
                          <span className="text-[12px] font-medium text-[#111111]">
                            {formatScheduleDateLabel(schedDate)}
                          </span>
                        </div>

                        {hasOrderException(selectedOrder) && (
                          <div className="p-2.5 rounded-lg    text-amber-900 text-[11.5px] space-y-1">
                            <p className="font-medium flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span>Pickup Exception: {exReason || 'Courier pickup delay'}</span>
                            </p>
                            <p className="text-amber-700 text-[11px]">
                              Use the button below to cancel the existing waybill and assign a fresh Delhivery shipment.
                            </p>
                          </div>
                        )}

                        <div className="text-[11.5px] text-neutral-600 space-y-0.5 pt-1.5 border-t border-neutral-200/70">
                          <p>
                            <span className="text-neutral-500 font-medium">Picking From: </span>
                            <strong className="text-[#111111]">{selectedOrder.delhivery?.pickupLocation || activeHub.name}</strong>
                          </p>
                          <p className="text-[11px] text-neutral-500 leading-tight">
                            {activeHub.address}
                          </p>
                          <p className="text-[11.5px] text-neutral-700 pt-0.5">
                            <span className="text-neutral-500">Dispatch Partner: </span>
                            <strong className="text-[#111111]">{courierName}</strong>
                            {deliveryCost && (
                              <span className="ml-2 font-mono text-neutral-900 font-bold">
                                ₹{Number(deliveryCost).toFixed(2)}
                              </span>
                            )}
                          </p>
                          {pickupToken && (
                            <p className="text-[11px] text-neutral-700 font-mono pt-0.5">
                              Token / Ref: {pickupToken}
                            </p>
                          )}
                        </div>

                        {manifestUrl && (
                          <div className="pt-1">
                            <a
                              href={manifestUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11.5px] font-semibold text-[#111111] hover:underline inline-flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5 text-neutral-500" />
                              <span>View Official Pickup Manifest PDF</span>
                            </a>
                          </div>
                        )}

                        {/* Dedicated Cancel & Replace Shipment Button in Drawer */}
                        {Boolean(waybill) && (
                          <div className="pt-2 border-t border-neutral-200/60">
                            <button
                              type="button"
                              disabled={actionLoading === `replace-${selectedOrder.orderId}`}
                              onClick={() => handleReplaceShipment(selectedOrder)}
                              className="w-full py-2 px-3 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-300 text-[12px] font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                              title="Cancel current waybill and generate a new Delhivery shipment"
                            >
                              {actionLoading === `replace-${selectedOrder.orderId}` ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-neutral-700" />
                                  <span>Cancelling & Replacing Waybill...</span>
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="w-3.5 h-3.5 text-neutral-700" />
                                  <span>Cancel & Replace Delhivery Waybill</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Complete Delivery History & All Live Delhivery Scans */}
                    {(activities.length > 0 || waybill) && (() => {
                      const timelineSteps = buildDeliveryTimeline(selectedOrder, activities, stage);
                      const totalScanCount = timelineSteps.reduce((sum, st) => sum + st.scans.length, 0);
                      return (
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] tracking-wider text-neutral-500 font-medium">
                              Live Delhivery Scans ({totalScanCount})
                            </span>
                            {edd && (
                              <span className="text-[11px] font-medium text-[#111111]">
                                ETA: {formatScheduleDateLabel(edd)}
                              </span>
                            )}
                          </div>

                          <div className="max-h-[420px] overflow-y-auto pr-1 pt-0.5">
                            {timelineSteps.map((step, sIdx) => {
                              const isLastStep = sIdx === timelineSteps.length - 1;
                              const nextCompleted = !isLastStep && timelineSteps[sIdx + 1]?.completed;
                              return (
                                <div key={step.key} className="relative pl-6 pb-3.5 last:pb-0">
                                  {!isLastStep && (
                                    <span
                                      className={`absolute left-[7px] top-4 bottom-0 w-[1.5px] ${
                                        step.completed && nextCompleted ? 'bg-[#0B7D3E]' : 'bg-neutral-200'
                                      }`}
                                    />
                                  )}
                                  <span
                                    className={`absolute left-0 top-0.5 w-4 h-4 rounded-full flex items-center justify-center ${
                                      step.completed ? 'bg-[#0B7D3E]/15' : 'bg-neutral-100'
                                    }`}
                                  >
                                    <span
                                      className={`w-2.5 h-2.5 rounded-full ${
                                        step.completed ? 'bg-[#0B7D3E]' : 'bg-neutral-300'
                                      }`}
                                    />
                                  </span>

                                  <div>
                                    <p className={`text-[13px] font-medium leading-tight ${step.completed ? 'text-[#111111]' : 'text-neutral-400'}`}>
                                      {step.label}
                                    </p>
                                    {step.timestamp && (
                                      <p className="text-[11px] text-neutral-500 mt-0.5">
                                        {formatScanTimestamp(step.timestamp, { withYear: true })}
                                      </p>
                                    )}
                                  </div>

                                  {step.scans.length > 0 && (
                                    <div className="mt-2 space-y-2 border-l border-neutral-200/80 pl-3 ml-0.5">
                                      {step.scans.map((act, idx) => {
                                        const text = String(act?.activity || '').trim();
                                        const loc = String(act?.location || '').trim();
                                        const fullLine = loc && !text.toLowerCase().includes(loc.toLowerCase())
                                          ? `${text} at ${loc}`
                                          : text;
                                        return (
                                          <div key={`${step.key}-${idx}-${act.date || idx}`} className="text-[11.5px] leading-snug">
                                            <p className="text-[10.5px] text-neutral-400 font-medium">
                                              {formatScanTimestamp(act.date)}
                                            </p>
                                            <p className="text-neutral-700 mt-0.5">
                                              {fullLine}
                                            </p>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="flex items-center gap-2 pt-1">
                      {waybill ? (
                        <a
                          href={labelUrl ? `/api/orders/${encodeURIComponent(selectedOrder.orderId)}/label` : `/api/orders/${encodeURIComponent(selectedOrder.orderId)}/label`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-[#111111] text-[12px] font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <Printer className="w-3.5 h-3.5 text-neutral-600" />
                          <span>Print Label PDF</span>
                        </a>
                      ) : stage === 'pickups' ? (
                        <button
                          type="button"
                          disabled={actionLoading === selectedOrder.orderId}
                          onClick={(e) => handleGenerateLabel(selectedOrder.orderId, e)}
                          className="flex-1 py-2 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-[#111111] text-[12px] font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          {actionLoading === selectedOrder.orderId ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-neutral-600" />
                          ) : (
                            <>
                              <Printer className="w-3.5 h-3.5 text-neutral-600" />
                              <span>Print Label PDF</span>
                            </>
                          )}
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(selectedOrder)}
                        className="flex-1 py-2 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-[#111111] text-[12px] font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-neutral-600" />
                        <span>Tax Invoice PDF</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* 6. Internal Notes Card */}
              <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3">
                <div className="flex items-center gap-1.5 sm:gap-2 pb-1 border-b border-neutral-100">
                  <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                  <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                    Internal Notes & Remarks
                  </span>
                </div>
                <div className="pt-0.5">
                  <FloatingTextarea
                    label="Internal remarks (call customer, verified address)..."
                    rows={2}
                    value={editForm.internalNote}
                    onChange={(e) => setEditForm({ ...editForm, internalNote: e.target.value })}
                  />
                </div>
              </div>

              {/* 7. Customer Notifications (Email via Hostinger SMTP & WhatsApp) */}
              <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600" />
                    <span className="text-[10.5px] sm:text-[11.5px] font-bold tracking-wider text-neutral-800">
                      Customer Notifications
                    </span>
                  </div>
                  <span className="text-[9.5px] sm:text-[10px] font-bold text-emerald-700">
                    Email Active
                  </span>
                </div>

             
              </div>

            </div>

            {/* Sticky Bottom Save / Discard Bar */}
            <div className="px-3.5 sm:px-6 py-2.5 sm:py-3.5 border-t border-neutral-200 bg-white sticky bottom-0 z-30 flex items-center justify-between gap-2.5 sm:gap-3 shadow-lg">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-3.5 sm:px-4 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-[#111111] font-semibold text-[12px] sm:text-[13px] transition-colors cursor-pointer"
              >
                Close
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveOrder}
                className="px-4 sm:px-6 py-2 rounded-lg bg-[#111111] hover:bg-black active:scale-[0.98] text-white font-bold text-[12px] sm:text-[13px] transition-all shadow-sm flex items-center gap-1.5 sm:gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-white" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COD Payouts & Delhivery Remittance Modal */}
      {showCodPayoutsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-6"
          onClick={() => setShowCodPayoutsModal(false)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[88vh] rounded-2xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] sm:text-[18px] font-bold text-[#111111]">
                  Delhivery COD Payouts &amp; Remittance
                </h2>
                <p className="text-[12px] text-neutral-500 mt-0.5">
                  Transferred within 48 hours of delivery when Delhivery wallet balance is positive
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCodPayoutsModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#111111]" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Summary Strip */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl border border-neutral-200 bg-neutral-50/70">
                  <span className="text-[11px] text-neutral-500 block">Pending Payout (48h)</span>
                  <span className="text-[18px] font-bold text-[#111111]">
                    ₹{codPayoutStats.pendingAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-neutral-500 block">{codPayoutStats.pendingCount} delivered COD</span>
                </div>
                <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50">
                  <span className="text-[11px] text-emerald-700 block">Settled (UTR Recorded)</span>
                  <span className="text-[18px] font-bold text-emerald-900">
                    ₹{codPayoutStats.remittedAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-emerald-700 block">{codPayoutStats.remittedCount} settled</span>
                </div>
                <div className="p-3 rounded-xl border border-neutral-200 bg-white">
                  <span className="text-[11px] text-neutral-500 block">COD In Transit</span>
                  <span className="text-[18px] font-bold text-[#111111]">
                    ₹{codPayoutStats.inTransitCodAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-neutral-500 block">{codPayoutStats.inTransitCodCount} active COD</span>
                </div>
              </div>

              {/* CSV Import Bar */}
              <div className="p-3.5 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-[12px] text-neutral-600 leading-snug">
                  <strong className="text-[#111111]">Import Delhivery Remittance CSV:</strong> Download the AWB settlement CSV from{' '}
                  <span className="font-medium text-[#111111]">Delhivery One → Finances → Remittance</span> to stamp UTRs automatically.
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={codCsvInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={handleUploadRemittanceCsv}
                  />
                  <button
                    type="button"
                    disabled={codUploadLoading}
                    onClick={() => codCsvInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-lg bg-[#111111] hover:bg-black text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{codUploadLoading ? 'Importing...' : 'Upload Remittance CSV'}</span>
                  </button>
                </div>
              </div>

              {/* Delivered COD Ledger Table */}
              {codPayoutStats.deliveredCod.length === 0 ? (
                <div className="text-center py-8 text-[13px] text-neutral-500">
                  No delivered COD orders yet. Once a COD shipment reaches Delivered, its 48-hour payout window appears here.
                </div>
              ) : (
                <div className="border border-neutral-200 rounded-xl overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 px-3.5 py-2 bg-neutral-100 text-[11px] font-medium text-neutral-600 border-b border-neutral-200">
                    <div className="col-span-3">Order &amp; AWB</div>
                    <div className="col-span-3">Delivered &amp; Due (48h)</div>
                    <div className="col-span-2 text-right">COD Amount</div>
                    <div className="col-span-4 text-right">Remittance / UTR</div>
                  </div>
                  <div className="divide-y divide-neutral-200 max-h-[340px] overflow-y-auto">
                    {codPayoutStats.deliveredCod.map(({ ord, rem, codAmt }) => {
                      const wbn = getOrderWaybill(ord);
                      const isEditing = editingUtrOrderId === ord.orderId;
                      return (
                        <div key={`cod-row-${ord.orderId}`} className="px-3.5 py-2.5 text-[12px] bg-white space-y-2">
                          <div className="grid grid-cols-12 gap-2 items-center">
                            <div className="col-span-3 min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setShowCodPayoutsModal(false);
                                  setSelectedOrder(ord);
                                }}
                                className="font-semibold text-[#111111] hover:underline cursor-pointer block truncate"
                              >
                                #{ord.orderId}
                              </button>
                              <span className="text-[11px] text-neutral-500 block truncate">
                                {ord.customer?.name || 'Customer'}{wbn ? ` · ${wbn}` : ''}
                              </span>
                            </div>
                            <div className="col-span-3 text-[11px] text-neutral-600">
                              <div>
                                Del: {rem.deliveredDate ? rem.deliveredDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
                              </div>
                              <div className="text-[#111111] font-medium">
                                {rem.isRemitted ? `Paid ${rem.dateText || ''}` : rem.value}
                              </div>
                            </div>
                            <div className="col-span-2 text-right font-semibold text-[#111111]">
                              ₹{Number(codAmt).toLocaleString('en-IN')}
                            </div>
                            <div className="col-span-4 text-right">
                              {rem.isRemitted ? (
                                <div className="inline-flex items-center gap-1.5 justify-end">
                                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10.5px] font-medium">
                                    UTR: {rem.utr}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingUtrOrderId(isEditing ? null : ord.orderId);
                                      setUtrForm({
                                        utr: rem.utr || '',
                                        remittanceNumber: rem.remittanceNumber || '',
                                        remittanceDate: new Date().toISOString().slice(0, 10),
                                        remittedAmount: String(codAmt || ''),
                                      });
                                    }}
                                    className="text-[11px] text-neutral-500 underline cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingUtrOrderId(isEditing ? null : ord.orderId);
                                    setUtrForm({
                                      utr: '',
                                      remittanceNumber: '',
                                      remittanceDate: new Date().toISOString().slice(0, 10),
                                      remittedAmount: String(codAmt || ''),
                                    });
                                  }}
                                  className="px-2.5 py-1 rounded-md border border-neutral-300 hover:border-[#111111] text-[11px] font-medium text-[#111111] cursor-pointer"
                                >
                                  {isEditing ? 'Cancel' : 'Record UTR'}
                                </button>
                              )}
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                placeholder="Bank Transaction ID (UTR)*"
                                value={utrForm.utr}
                                onChange={(e) => setUtrForm((p) => ({ ...p, utr: e.target.value }))}
                                className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                              />
                              <input
                                type="text"
                                placeholder="Remittance # (opt.)"
                                value={utrForm.remittanceNumber}
                                onChange={(e) => setUtrForm((p) => ({ ...p, remittanceNumber: e.target.value }))}
                                className="w-36 px-2.5 py-1.5 rounded border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                              />
                              <input
                                type="date"
                                value={utrForm.remittanceDate}
                                onChange={(e) => setUtrForm((p) => ({ ...p, remittanceDate: e.target.value }))}
                                className="px-2.5 py-1.5 rounded border border-neutral-300 text-[11.5px] outline-none focus:border-[#111111]"
                              />
                              <button
                                type="button"
                                disabled={savingUtr}
                                onClick={() => handleSaveManualUtr(ord.orderId, codAmt)}
                                className="px-3 py-1.5 rounded bg-[#111111] hover:bg-black text-white text-[11.5px] font-medium cursor-pointer disabled:opacity-50"
                              >
                                {savingUtr ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-500">Loading orders...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
