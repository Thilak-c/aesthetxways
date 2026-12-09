"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Receipt,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  CreditCard,
  Banknote,
  Smartphone,
  Layers,
  Search,
  RefreshCw,
  Download,
  Printer,
  Eye,
  ExternalLink,
  Plus,
  ArrowUpRight,
  Store,
  Calendar,
  Percent,
  CheckCircle2,
  Clock,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react";
import toast from "react-hot-toast";
import ThermalBillModal, {
  triggerDirectPdfPrint,
  triggerDirectPdfDownload,
} from "@/components/billing/ThermalBillModal";

const TIMEFRAMES = [
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "this_month", label: "This Month" },
  { id: "all", label: "All Time" },
];

// Gentle spline bezier curve generator with natural damping
function getGentleCurvePath(points) {
  if (!points || points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const tension = 0.12; // Gentle curve without artificial bulges
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

// Clean axis currency formatter
function formatAxisCurrency(val) {
  if (!val || val === 0) return "₹0";
  if (val >= 100000) {
    const lVal = val / 100000;
    return Number.isInteger(lVal) ? `₹${lVal}L` : `₹${lVal.toFixed(1)}L`;
  }
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  return `₹${val}`;
}

export default function BillingInsightPage() {
  const [range, setRange] = useState("7d");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchBillQuery, setSearchBillQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Thermal bill preview modal state
  const [previewBill, setPreviewBill] = useState(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Fetch billing insights
  const fetchInsights = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/pos/billing/insights?range=${range}&branch=${selectedBranch}`
      );
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        toast.error(json.error || "Failed to load billing insights");
      }
    } catch (err) {
      console.error("Failed to load billing insights:", err);
      toast.error("Failed to connect to billing database");
    } finally {
      setLoading(false);
    }
  }, [range, selectedBranch]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const kpis = data?.kpis || {
    totalRevenue: 0,
    totalBills: 0,
    avgBillValue: 0,
    totalItemsSold: 0,
    totalDiscounts: 0,
    totalTax: 0,
    subtotal: 0,
    revenueGrowth: null,
    billsGrowth: null,
  };

  const paymentMethods = data?.paymentMethods || [];
  const topItems = (data?.topItems || []).slice(0, 10);
  const dailyChart = data?.dailyChart || [];
  const recentBills = data?.recentBills || [];
  const availableBranches = data?.branches || ["patna", "gaya"];

  // Filtered recent bills
  const filteredBills = useMemo(() => {
    return recentBills.filter((b) => {
      const q = searchBillQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (b.billNumber && String(b.billNumber).toLowerCase().includes(q)) ||
        (b.customerName && b.customerName.toLowerCase().includes(q)) ||
        (b.customerPhone && b.customerPhone.includes(q));

      const matchPayment =
        paymentFilter === "all" ||
        (b.paymentMethod && b.paymentMethod.toLowerCase() === paymentFilter.toLowerCase());

      return matchSearch && matchPayment;
    });
  }, [recentBills, searchBillQuery, paymentFilter]);

  // Export CSV Handler
  const handleExportCSV = () => {
    if (!recentBills.length) {
      toast.error("No billing records to export");
      return;
    }

    const headers = [
      "Bill Number",
      "Customer Name",
      "Phone",
      "Items Count",
      "Payment Method",
      "Branch",
      "Total Amount",
      "Created At",
    ];

    const rows = recentBills.map((b) => [
      `"${b.billNumber || ""}"`,
      `"${(b.customerName || "Walk-in").replace(/"/g, '""')}"`,
      `"${b.customerPhone || ""}"`,
      b.itemsCount || 1,
      `"${b.paymentMethod || "cash"}"`,
      `"${b.branch || ""}"`,
      b.total || 0,
      `"${b.createdAt ? new Date(b.createdAt).toLocaleString("en-IN") : ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `aesthetxways_billing_${range}_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Billing CSV exported successfully");
  };

  // Preview bill modal trigger
  const handleOpenPreview = async (bill) => {
    try {
      const res = await fetch(`/api/pos/bills/${bill.billNumber}`);
      const json = await res.json();
      if (json.success && json.bill) {
        setPreviewBill(json.bill);
        setIsPdfModalOpen(true);
      } else {
        toast.error("Failed to load invoice receipt data");
      }
    } catch {
      toast.error("Network error while loading invoice");
    }
  };

  // Multi-line chart series toggles & hover state
  const [visibleSeries, setVisibleSeries] = useState({
    patna: false,
    gaya: false,
    all: true,
  });
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null);

  // Synchronize graph lines when Branch Selector changes:
  // When selectedBranch is "all" -> only show total black line, remove red and blue
  useEffect(() => {
    if (selectedBranch === "all") {
      setVisibleSeries({ patna: false, gaya: false, all: true });
    } else if (selectedBranch === "patna") {
      setVisibleSeries({ patna: true, gaya: false, all: false });
    } else if (selectedBranch === "gaya") {
      setVisibleSeries({ patna: false, gaya: true, all: false });
    } else {
      setVisibleSeries({ patna: false, gaya: false, all: true });
    }
  }, [selectedBranch]);

  // SVG Dimensions & Margins (100% Full-Width)
  const svgWidth = 1100;
  const svgHeight = 330;
  const padLeft = 85;
  const padRight = 30;
  const padTop = 20;
  const padBottom = 40;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  // Continuous daily timeline to fix distorted X-axis spacing and gap artifacts
  const continuousDailyChart = useMemo(() => {
    if (!dailyChart || dailyChart.length === 0) return [];
    const dateMap = new Map();
    dailyChart.forEach((item) => {
      if (item.date) dateMap.set(item.date, item);
    });

    const sortedDates = [...dateMap.keys()].sort();
    if (sortedDates.length === 0) return [];

    const firstDate = new Date(sortedDates[0]);
    const lastDate = new Date(sortedDates[sortedDates.length - 1]);
    const filled = [];

    const cur = new Date(firstDate);
    while (cur <= lastDate) {
      const iso = cur.toISOString().split("T")[0];
      if (dateMap.has(iso)) {
        filled.push({ ...dateMap.get(iso), hasData: true });
      } else {
        filled.push({
          date: iso,
          revenue: 0,
          patnaRevenue: 0,
          gayaRevenue: 0,
          count: 0,
          hasData: false,
        });
      }
      cur.setDate(cur.getDate() + 1);
    }
    return filled;
  }, [dailyChart]);

  // Compute maximum value based on active/selected branch for optimal curve scaling.
  // Minimum Y-axis ceiling is fixed to at least ₹1,00,000 (₹1.0L). If data exceeds ₹1L, it scales higher.
  const chartMaxVal = useMemo(() => {
    const MIN_AXIS_MAX = 100000; // Minimum ₹1,00,000 scale (₹0, ₹20k, ₹40k, ₹60k, ₹80k, ₹1.0L)
    if (!continuousDailyChart || continuousDailyChart.length === 0) return MIN_AXIS_MAX;
    let max = 0;
    continuousDailyChart.forEach((d) => {
      if (selectedBranch === "patna") {
        max = Math.max(max, d.patnaRevenue || 0);
      } else if (selectedBranch === "gaya") {
        max = Math.max(max, d.gayaRevenue || 0);
      } else {
        const allRev = visibleSeries.all ? (d.revenue || 0) : 0;
        const patna = visibleSeries.patna ? (d.patnaRevenue || 0) : 0;
        const gaya = visibleSeries.gaya ? (d.gayaRevenue || 0) : 0;
        max = Math.max(max, allRev, patna, gaya);
      }
    });

    if (max <= MIN_AXIS_MAX) {
      return MIN_AXIS_MAX;
    }

    const rawStep = max / 5;
    const power = Math.pow(10, Math.floor(Math.log10(rawStep || 1)));
    const niceStep = Math.max(20000, Math.ceil(rawStep / power) * power);
    return niceStep * 5;
  }, [continuousDailyChart, selectedBranch, visibleSeries]);

  const yTicks = useMemo(() => {
    const step = chartMaxVal / 5;
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const val = Math.round(step * i);
      const y = padTop + plotH - (val / chartMaxVal) * plotH;
      return { val, y };
    });
  }, [chartMaxVal, plotH, padTop]);

  const chartData = useMemo(() => {
    if (!continuousDailyChart || continuousDailyChart.length === 0) {
      return { points: [], patnaPts: [], gayaPts: [], allPts: [] };
    }
    const n = continuousDailyChart.length;
    const points = [];
    const patnaPts = [];
    const gayaPts = [];
    const allPts = [];

    continuousDailyChart.forEach((d, i) => {
      const x = n === 1 ? padLeft + plotW / 2 : padLeft + (i / (n - 1)) * plotW;
      const pRev = d.patnaRevenue || 0;
      const gRev = d.gayaRevenue || 0;
      const aRev = d.revenue || 0;

      const pY = padTop + plotH - (Math.min(chartMaxVal, pRev) / chartMaxVal) * plotH;
      const gY = padTop + plotH - (Math.min(chartMaxVal, gRev) / chartMaxVal) * plotH;
      const aY = padTop + plotH - (Math.min(chartMaxVal, aRev) / chartMaxVal) * plotH;

      patnaPts.push({ x, y: pY, val: pRev });
      gayaPts.push({ x, y: gY, val: gRev });
      allPts.push({ x, y: aY, val: aRev });

      let label = d.date ? d.date.slice(5) : "";
      try {
        const dt = new Date(d.date);
        label = dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      } catch { }

      points.push({
        x,
        date: d.date,
        label,
        data: d,
        hasData: d.hasData,
        patnaRev: pRev,
        gayaRev: gRev,
        allRev: aRev,
        pY,
        gY,
        aY,
      });
    });

    return { points, patnaPts, gayaPts, allPts };
  }, [continuousDailyChart, chartMaxVal, plotW, plotH, padLeft, padTop]);

  const patnaPath = useMemo(() => getGentleCurvePath(chartData.patnaPts), [chartData.patnaPts]);
  const gayaPath = useMemo(() => getGentleCurvePath(chartData.gayaPts), [chartData.gayaPts]);
  const allPath = useMemo(() => getGentleCurvePath(chartData.allPts), [chartData.allPts]);

  // Subtle ground area fill under Total line to anchor chart softly
  const totalAreaPath = useMemo(() => {
    if (!allPath || !chartData.points.length) return "";
    const first = chartData.points[0];
    const last = chartData.points[chartData.points.length - 1];
    const groundY = padTop + plotH;
    return `${allPath} L ${last.x.toFixed(1)} ${groundY} L ${first.x.toFixed(1)} ${groundY} Z`;
  }, [allPath, chartData.points, padTop, plotH]);

  return (
    <div
      className="w-full min-h-screen bg-[#f8f9fa] text-neutral-900 px-4 py-6 md:px-8 md:py-8 select-none font-helvetica"
      style={{ fontFamily: "'Helvetica Now Text', 'Helvetica Now Text Medium', 'Helvetica Now Text Bold', sans-serif" }}
    >
      {/* ========================================================= */}
      {/* TOP HEADER: Title, Breadcrumbs, POS Launcher & Actions   */}
      {/* ========================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-0">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#111111] tracking-tight">
            Billing Overview
          </h1>

        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">




          {/* Launch POS Counter Button */}
          <Link
            href="/website/billing/desk"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md hover:shadow-lg active:scale-95 group"
          >
            <Plus className="w-4 h-4 text-white group-hover:rotate-90 transition-transform duration-200" />
            <span>New Bill</span>

          </Link>
        </div>
      </div>

      {/* ========================================================= */}
      {/* FILTER CONTROLS: Timeframe Selector & Branch Switcher      */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 p-2 rounded-2xl">
        {/* Timeframe Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {TIMEFRAMES.map((tf) => {
            const isActive = range === tf.id;
            return (
              <button
                key={tf.id}
                onClick={() => setRange(tf.id)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${isActive
                  ? "bg-[#111111] text-white shadow-xs"
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
                  }`}
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        {/* Branch Selector */}
        <div className="flex items-center gap-1.5 pl-2 sm:border-l sm:border-neutral-200">
          <Store className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Store:</span>
          <div className="flex items-center p-0.5 rounded-lg bg-neutral-100 border border-neutral-200/70">
            <button
              onClick={() => setSelectedBranch("all")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer ${selectedBranch === "all"
                ? "bg-white text-black shadow-2xs"
                : "text-neutral-500 hover:text-black"
                }`}
            >
              All
            </button>
            {availableBranches.map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBranch(b)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer ${selectedBranch === b
                  ? "bg-white text-black shadow-2xs"
                  : "text-neutral-500 hover:text-black"
                  }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>



      {/* ========================================================= */}
      {/* SALES TREND REVENUE COMPARISON GRAPH (100% FULL WIDTH)    */}
      {/* ========================================================= */}
      <div className="w-full flex flex-col justify-between mb-7">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">


          </div>
        </div>

        {/* SVG Multi-Line Chart (Modernized Linear/Stripe style) */}
        {dailyChart.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-neutral-400">
            No sales data recorded for the selected period
          </div>
        ) : (
          <div className="w-full relative overflow-x-auto select-none py-1">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto min-w-[620px] overflow-visible"
              style={{ fontFamily: "'Helvetica Now Text', 'Helvetica Now Text Medium', sans-serif" }}
              onMouseLeave={() => setHoveredPointIndex(null)}
            >
              <defs>
                {/* Subtle soft gradient area fill for All / Total sales */}
                <linearGradient id="totalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#111111" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#111111" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Faint Horizontal Gridlines only (no vertical lines, no heavy outer box) */}
              {yTicks.map((tick, idx) => (
                <line
                  key={`y-grid-${tick.val}`}
                  x1={padLeft}
                  y1={tick.y}
                  x2={padLeft + plotW}
                  y2={tick.y}
                  stroke={idx === yTicks.length - 1 ? "#cbd5e1" : "#f1f5f9"}
                  strokeWidth={idx === yTicks.length - 1 ? "1.2" : "1"}
                  strokeDasharray={idx === yTicks.length - 1 ? "none" : "3 3"}
                />
              ))}

              {/* Y-Axis Value Labels on Left (Clean Sans-Serif font, formatted cleanly) */}
              {yTicks.map((tick) => (
                <text
                  key={`y-label-${tick.val}`}
                  x={padLeft - 12}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="text-[11px] fill-neutral-400 font-normal select-none"
                >
                  {formatAxisCurrency(tick.val)}
                </text>
              ))}

              {/* X-Axis Clean Date Labels at Bottom (Evenly spaced without clutter) */}
              {chartData.points.map((pt, i) => {
                const totalPts = chartData.points.length;
                const step = Math.max(1, Math.ceil(totalPts / 8));
                const isFirst = i === 0;
                const isLast = i === totalPts - 1;
                const isSample = i % step === 0 && i < totalPts - step / 2;
                if (!isFirst && !isLast && !isSample) return null;

                return (
                  <text
                    key={`x-label-${pt.date || i}`}
                    x={pt.x}
                    y={padTop + plotH + 20}
                    textAnchor={isFirst ? "start" : isLast ? "end" : "middle"}
                    className="text-[11px] fill-neutral-400 font-normal select-none"
                  >
                    {pt.label}
                  </text>
                );
              })}

              {/* Total / All Stores Soft Gradient Area Fill */}
              {visibleSeries.all && totalAreaPath && (
                <path
                  d={totalAreaPath}
                  fill="url(#totalAreaGrad)"
                  className="transition-opacity duration-300"
                />
              )}

              {/* 1. All / Total Line (Dark / Black solid line when on All stores) */}
              {visibleSeries.all && allPath && (
                <path
                  d={allPath}
                  fill="none"
                  stroke="#111111"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* 2. Patna Curved Line (Vibrant Blue: #2563eb) */}
              {visibleSeries.patna && patnaPath && (
                <path
                  d={patnaPath}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* 3. Gaya Curved Line (Vibrant Rose/Red: #e11d48) */}
              {visibleSeries.gaya && gayaPath && (
                <path
                  d={gayaPath}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Actual Data Point Markers (Dots only on days with actual recorded sales) */}
              {chartData.points.map((pt, idx) => {
                if (!pt.hasData) return null;
                return (
                  <g key={`dots-${pt.date || idx}`}>
                    {visibleSeries.patna && pt.patnaRev > 0 && (
                      <circle
                        cx={pt.x}
                        cy={pt.pY}
                        r="3"
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                    {visibleSeries.gaya && pt.gayaRev > 0 && (
                      <circle
                        cx={pt.x}
                        cy={pt.gY}
                        r="3"
                        fill="#e11d48"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                    {visibleSeries.all && pt.allRev > 0 && (
                      <circle
                        cx={pt.x}
                        cy={pt.aY}
                        r="3"
                        fill="#111111"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                );
              })}

              {/* Active Hover Guideline and Data Points */}
              {hoveredPointIndex !== null && chartData.points[hoveredPointIndex] && (
                <g pointerEvents="none">
                  {/* Vertical Guideline */}
                  <line
                    x1={chartData.points[hoveredPointIndex].x}
                    y1={padTop}
                    x2={chartData.points[hoveredPointIndex].x}
                    y2={padTop + plotH}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Patna Point Dot on hover */}
                  {visibleSeries.patna && (
                    <circle
                      cx={chartData.points[hoveredPointIndex].x}
                      cy={chartData.points[hoveredPointIndex].pY}
                      r="5"
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="shadow-sm"
                    />
                  )}

                  {/* Gaya Point Dot on hover */}
                  {visibleSeries.gaya && (
                    <circle
                      cx={chartData.points[hoveredPointIndex].x}
                      cy={chartData.points[hoveredPointIndex].gY}
                      r="5"
                      fill="#e11d48"
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="shadow-sm"
                    />
                  )}

                  {/* All Point Dot on hover */}
                  {visibleSeries.all && (
                    <circle
                      cx={chartData.points[hoveredPointIndex].x}
                      cy={chartData.points[hoveredPointIndex].aY}
                      r="4.5"
                      fill="#111111"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  )}
                </g>
              )}

              {/* Transparent Hover Hit Areas across X-Axis */}
              {chartData.points.map((pt, i) => {
                const sliceW = plotW / Math.max(1, chartData.points.length);
                return (
                  <rect
                    key={`hit-${pt.date || i}`}
                    x={pt.x - sliceW / 2}
                    y={padTop}
                    width={sliceW}
                    height={plotH}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoveredPointIndex(i)}
                  />
                );
              })}
            </svg>

            {/* Floating Tooltip when hovering a point */}
            {hoveredPointIndex !== null && chartData.points[hoveredPointIndex] && (
              <div
                className="absolute pointer-events-none z-30 bg-neutral-900/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl text-xs space-y-1.5 transition-all duration-75 border border-white/10"
                style={{
                  left: `${Math.min(
                    85,
                    Math.max(
                      15,
                      (chartData.points[hoveredPointIndex].x / svgWidth) * 100
                    )
                  )}%`,
                  top: "24px",
                  transform: "translateX(-50%)",
                }}
              >
                <div className="font-semibold text-neutral-200 border-b border-white/10 pb-1 flex items-center justify-between gap-4">
                  <span>{chartData.points[hoveredPointIndex].date}</span>
                  <span className="text-[10px] text-neutral-400">
                    {chartData.points[hoveredPointIndex].data.count} bills
                  </span>
                </div>
                <div className="space-y-1 pt-0.5">
                  {visibleSeries.patna && (
                    <div className="flex items-center justify-between gap-4 text-[#93c5fd]">
                      <span className="flex items-center gap-1.5 font-medium text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-[#2563eb]" />
                        Patna:
                      </span>
                      <span className="font-semibold">
                        ₹{chartData.points[hoveredPointIndex].patnaRev.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                  {visibleSeries.gaya && (
                    <div className="flex items-center justify-between gap-4 text-[#fda4af]">
                      <span className="flex items-center gap-1.5 font-medium text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-[#e11d48]" />
                        Gaya:
                      </span>
                      <span className="font-semibold">
                        ₹{chartData.points[hoveredPointIndex].gayaRev.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                  {visibleSeries.all && (
                    <div className="flex items-center justify-between gap-4 text-neutral-300 border-t border-white/10 pt-1">
                      <span className="flex items-center gap-1.5 font-medium text-[11px]">
                        <span className="w-2.5 h-0.5 rounded-full bg-slate-400" />
                        Total:
                      </span>
                      <span className="font-semibold">
                        ₹{chartData.points[hoveredPointIndex].allRev.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Clean Inline Legend (No clunky pills or status-tag borders) */}
        <div className="mt-4 pt-3 flex flex-wrap items-center justify-center gap-7 text-xs font-medium select-none text-neutral-600">
          {/* Total / All Stores Series Toggle */}
          <button
            type="button"
            onClick={() => setSelectedBranch("all")}
            className={`inline-flex items-center gap-2 transition-all cursor-pointer ${selectedBranch === "all"
              ? "text-neutral-900 font-semibold opacity-100"
              : "text-neutral-400 opacity-60 hover:opacity-90"
              }`}
            title="Show Total / All Stores"
          >
            <span className="w-4 h-0 border-b-2 border-black inline-block" />
            <span>All Stores</span>
          </button>

          {/* Patna Series Toggle (Blue) */}
          <button
            type="button"
            onClick={() => setSelectedBranch(selectedBranch === "patna" ? "all" : "patna")}
            className={`inline-flex items-center gap-2 transition-all cursor-pointer ${selectedBranch === "patna"
              ? "text-neutral-900 font-semibold opacity-100"
              : "text-neutral-400 opacity-60 hover:opacity-90"
              }`}
            title="Click to view Patna store"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
            <span>Patna</span>
          </button>

          {/* Gaya Series Toggle (Rose/Red) */}
          <button
            type="button"
            onClick={() => setSelectedBranch(selectedBranch === "gaya" ? "all" : "gaya")}
            className={`inline-flex items-center gap-2 transition-all cursor-pointer ${selectedBranch === "gaya"
              ? "text-neutral-900 font-semibold opacity-100"
              : "text-neutral-400 opacity-60 hover:opacity-90"
              }`}
            title="Click to view Gaya store"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#e11d48]" />
            <span>Gaya</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TOP IN-STORE PRODUCTS & BRANCH COMPARISON                 */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-7">
        {/* Top In-Store Best Sellers - Ranked Horizontal Bar Chart (2 Cols) */}
        <div className="lg:col-span-2  ">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-3 border-b border-neutral-100">
            <div>
        
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-500">
         
            </div>
          </div>

          {topItems.length === 0 ? (
            <div className="py-16 text-center text-xs text-neutral-400">
              No product sales recorded in this period
            </div>
          ) : (() => {
            const maxQty = Math.max(...topItems.map((it) => it.quantity || 0), 1);
            // Calculate a clean rounded max for grid axis markers (e.g., 50, 100, 250, 500)
            const rawStep = maxQty / 4;
            const power = Math.pow(10, Math.floor(Math.log10(rawStep || 1)));
            const step = Math.max(5, Math.ceil(rawStep / power) * power);
            const axisMax = step * 4;
            const axisMarkers = [0, step, step * 2, step * 3, axisMax];

            return (
              <div className="w-full">
                {/* Horizontal Bar Chart Container */}
                <div className="relative">
                  {/* Background Vertical Dotted Grid Lines */}
                  <div className="absolute inset-0 left-36 sm:left-48 right-0 pointer-events-none flex justify-between">
                    {axisMarkers.map((marker, idx) => (
                      <div
                        key={`grid-${marker}-${idx}`}
                        className="h-full border-r border-dashed border-neutral-200/80"
                        style={{ left: `${(marker / axisMax) * 100}%` }}
                      />
                    ))}
                  </div>

                  {/* Product Rows */}
                  <div className="space-y-2.5 relative z-10 py-1">
                    {topItems.map((item, index) => {
                      const qty = item.quantity || 0;
                      const widthPercent = Math.min(100, Math.max(2, (qty / axisMax) * 100));

                      return (
                        <div
                          key={item.name + index}
                          className="flex items-center gap-3 group transition-colors"
                        >
                          {/* Product Label on Left */}
                          <div className="w-36 sm:w-48 shrink-0 flex items-center justify-end pr-2 text-right">
                            <span
                              className="text-[12px] font-medium text-neutral-800 truncate group-hover:text-black transition-colors"
                              title={item.name}
                            >
                              {item.name}
                            </span>
                          </div>

                          {/* Horizontal Bar Area */}
                          <div className="flex-1 relative h-7 flex items-center">
                            <div
                              style={{ width: `${widthPercent}%` }}
                              className="h-6 rounded-[3px] bg-[#111111] group-hover:bg-neutral-800 transition-all duration-500 ease-out flex items-center justify-end px-2.5 shadow-2xs min-w-[28px]"
                            >
                              {/* Quantity Number Inside the Bar (Like reference) */}
                              <span className="text-[11px] font-bold text-white select-none">
                                {qty}
                              </span>
                            </div>

                            {/* Revenue Indicator on Right on hover / subtle display */}
                            <span className="ml-2 text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-700 transition-colors whitespace-nowrap">
                              ₹{(item.revenue || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom X-Axis Axis Scale Labels */}
                  <div className="mt-4 pt-2 border-t border-neutral-200 flex justify-between pl-36 sm:pl-48 text-[11px] text-neutral-400 font-medium select-none">
                    {axisMarkers.map((val) => (
                      <span key={`axis-${val}`} className="transform -translate-x-1/2 first:translate-x-0 last:-translate-x-full">
                        {val}
                      </span>
                    ))}
                  </div>

                  {/* X-Axis Subtitle Label */}
                  <div className="text-center text-[10px] text-neutral-400 font-medium mt-1 uppercase tracking-wider pl-36 sm:pl-48">
                    Total Quantity Sold (Units)
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Store Branches Performance (1 Col - Modern Pie / Donut Chart) */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
              <div>
             
              </div>
              
            </div>

            {(() => {
              const branches = data?.branchBreakdown || [];
              const totalAmount = branches.reduce((sum, b) => sum + (b.amount || 0), 0);

              if (totalAmount === 0 || branches.length === 0) {
                return (
                  <div className="py-16 text-center text-xs text-neutral-400">
                    No branch revenue recorded for this period
                  </div>
                );
              }

              // Muted, faded aesthetic palette (a little less dark)
              // Patna: Faded steel slate-blue (#475569 / #3b82f6 muted), Gaya: Faded dusky rose-wine (#881337 / #9f1239 muted -> #8b3a4a / #944e5d)
              const getBranchColor = (branchName) => {
                const b = (branchName || "").toLowerCase();
                if (b === "patna") return "#334155"; // Faded slate steel blue
                if (b === "gaya") return "#833849";  // Faded dusky rose wine
                return "#52525b"; // Muted neutral slate
              };

              // Determine if a specific branch is currently selected
              const isSpecificBranchSelected = selectedBranch && selectedBranch !== "all";
              const activeBranchData = isSpecificBranchSelected
                ? branches.find((b) => b.branch.toLowerCase() === selectedBranch.toLowerCase())
                : null;
              const activeColor = isSpecificBranchSelected
                ? getBranchColor(selectedBranch)
                : "#111111";

              // Compute SVG Donut Chart Paths
              // Using standard 200x200 viewBox with center at (100, 100), outer radius 80, inner radius 54
              const cx = 100;
              const cy = 100;
              const r = 80;
              const innerR = 54;
              let currentAngle = -Math.PI / 2; // Start from top 12 o'clock

              const slices = branches.map((br) => {
                const share = br.amount / totalAmount;
                const angle = share * 2 * Math.PI;
                const startAngle = currentAngle;
                const endAngle = currentAngle + angle;
                currentAngle = endAngle;

                const x1 = cx + r * Math.cos(startAngle);
                const y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle);
                const y2 = cy + r * Math.sin(endAngle);

                const ix1 = cx + innerR * Math.cos(endAngle);
                const iy1 = cy + innerR * Math.sin(endAngle);
                const ix2 = cx + innerR * Math.cos(startAngle);
                const iy2 = cy + innerR * Math.sin(startAngle);

                const largeArc = angle > Math.PI ? 1 : 0;

                const pathData = `
                  M ${x1.toFixed(2)} ${y1.toFixed(2)}
                  A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}
                  L ${ix1.toFixed(2)} ${iy1.toFixed(2)}
                  A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2.toFixed(2)} ${iy2.toFixed(2)}
                  Z
                `;

                return {
                  ...br,
                  pathData,
                  color: getBranchColor(br.branch),
                  percent: Math.round(share * 100),
                };
              });

              // When a specific branch is selected, show 100% full pie ring in that branch's color
              const fullPieStrokeWidth = r - innerR; // 26px ring
              const fullPieRadius = innerR + fullPieStrokeWidth / 2; // 67px radius center

              return (
                <div className="space-y-5">
                  {/* Donut Chart Graphic with Centered Total */}
                  <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                    <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-0">
                      {isSpecificBranchSelected ? (
                        /* Whole Pie / Ring for selected branch */
                        <circle
                          cx={cx}
                          cy={cy}
                          r={fullPieRadius}
                          fill="none"
                          stroke={activeColor}
                          strokeWidth={fullPieStrokeWidth}
                          className="transition-all duration-300"
                        />
                      ) : (
                        /* Multi-slice pie for All branches */
                        slices.map((slice, idx) => (
                          <path
                            key={slice.branch || idx}
                            d={slice.pathData}
                            fill={slice.color}
                            stroke="#ffffff"
                            strokeWidth="2.5"
                            className="transition-transform duration-200 hover:opacity-90 cursor-pointer"
                            onClick={() => setSelectedBranch(slice.branch.toLowerCase())}
                          />
                        ))
                      )}
                    </svg>

                    {/* Centered Donut Summary Label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                     
                      <span className="text-sm font-bold text-neutral-900 tracking-tight">
                        {isSpecificBranchSelected ? (
                          "100%"
                        ) : totalAmount >= 100000 ? (
                          `₹${(totalAmount / 100000).toFixed(1)}L`
                        ) : (
                          `₹${(totalAmount / 1000).toFixed(0)}k`
                        )}
                      </span>
                      {isSpecificBranchSelected && activeBranchData && (
                        <span className="text-[10px] text-neutral-400 font-medium">
                          ₹{activeBranchData.amount.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Branch Breakdown Details & Legend */}
                  <div className="space- pt-1">
                    {slices.map((br) => (
                      <div
                        key={br.branch}
                        onClick={() => setSelectedBranch(br.branch.toLowerCase())}
                        className={`p-3 rounded-xl  transition-all cursor-pointer flex items-center justify-between ${
                          selectedBranch === br.branch.toLowerCase()
                            ? "border-neutral-900 bg-neutral-50/80 shadow-2xs"
                            : "border-neutral-200/7"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: br.color }}
                          />
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 block">
                              {br.branch}
                            </span>
                            <span className="text-[11px] text-neutral-400 font-medium">
                              {br.count} receipts ({br.percent}%)
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-neutral-900 block">
                            ₹{br.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="mt-5 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-400 font-medium">
            <span>Lifetime Bills: {data?.lifetime?.totalBills || 0}</span>
            <span>Total: ₹{(data?.lifetime?.totalRevenue || 0).toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

     

    </div>
  );
}
