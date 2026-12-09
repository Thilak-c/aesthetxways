import { NextResponse } from 'next/server';
import { initDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// Helper to calculate IST-adjusted date boundaries
function getISTDateRange(rangeKey) {
  // Current time in IST (UTC+5.5)
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);

  const istYear = istNow.getUTCFullYear();
  const istMonth = istNow.getUTCMonth();
  const istDate = istNow.getUTCDate();

  // Midnight today in UTC representing IST 00:00:00
  const todayStartUtc = new Date(Date.UTC(istYear, istMonth, istDate) - istOffsetMs);
  const todayEndUtc = new Date(todayStartUtc.getTime() + 24 * 60 * 60 * 1000 - 1);

  let startUtc;
  let endUtc = now;
  let prevStartUtc;
  let prevEndUtc;

  if (rangeKey === 'today') {
    startUtc = todayStartUtc;
    endUtc = todayEndUtc;
    prevStartUtc = new Date(todayStartUtc.getTime() - 24 * 60 * 60 * 1000);
    prevEndUtc = new Date(todayStartUtc.getTime() - 1);
  } else if (rangeKey === 'yesterday') {
    startUtc = new Date(todayStartUtc.getTime() - 24 * 60 * 60 * 1000);
    endUtc = new Date(todayStartUtc.getTime() - 1);
    prevStartUtc = new Date(todayStartUtc.getTime() - 48 * 60 * 60 * 1000);
    prevEndUtc = new Date(todayStartUtc.getTime() - 24 * 60 * 60 * 1000 - 1);
  } else if (rangeKey === '7d') {
    startUtc = new Date(todayStartUtc.getTime() - 6 * 24 * 60 * 60 * 1000);
    endUtc = todayEndUtc;
    prevStartUtc = new Date(startUtc.getTime() - 7 * 24 * 60 * 60 * 1000);
    prevEndUtc = new Date(startUtc.getTime() - 1);
  } else if (rangeKey === '30d') {
    startUtc = new Date(todayStartUtc.getTime() - 29 * 24 * 60 * 60 * 1000);
    endUtc = todayEndUtc;
    prevStartUtc = new Date(startUtc.getTime() - 30 * 24 * 60 * 60 * 1000);
    prevEndUtc = new Date(startUtc.getTime() - 1);
  } else if (rangeKey === 'this_month') {
    startUtc = new Date(Date.UTC(istYear, istMonth, 1) - istOffsetMs);
    endUtc = todayEndUtc;
    const prevMonthDate = new Date(Date.UTC(istYear, istMonth - 1, 1) - istOffsetMs);
    prevStartUtc = prevMonthDate;
    prevEndUtc = new Date(startUtc.getTime() - 1);
  } else {
    // 'all'
    startUtc = new Date(0);
    endUtc = new Date(Date.now() + 86400000);
    prevStartUtc = null;
    prevEndUtc = null;
  }

  return {
    startIso: startUtc.toISOString(),
    endIso: endUtc.toISOString(),
    prevStartIso: prevStartUtc ? prevStartUtc.toISOString() : null,
    prevEndIso: prevEndUtc ? prevEndUtc.toISOString() : null,
  };
}

export async function GET(request) {
  try {
    const db = await initDb();
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7d';
    const branch = searchParams.get('branch') || 'all';

    const { startIso, endIso, prevStartIso, prevEndIso } = getISTDateRange(range);

    // Build base match filter for range
    const filter = {};
    if (range !== 'all') {
      filter.createdAt = { $gte: startIso, $lte: endIso };
    }
    if (branch && branch !== 'all') {
      filter.branch = branch.toLowerCase();
    }

    // Previous period filter for delta comparison
    const prevFilter = {};
    if (prevStartIso && prevEndIso) {
      prevFilter.createdAt = { $gte: prevStartIso, $lte: prevEndIso };
      if (branch && branch !== 'all') {
        prevFilter.branch = branch.toLowerCase();
      }
    }

    // 1. Current Period Aggregations
    const currentAggPromise = db.collection('bills').aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalBills: { $sum: 1 },
          totalDiscount: { $sum: { $ifNull: ['$discountAmount', 0] } },
          totalTax: { $sum: { $ifNull: ['$tax', 0] } },
          subtotal: { $sum: { $ifNull: ['$subtotal', 0] } },
        },
      },
    ]).toArray();

    // 2. Previous Period Summary for trend %
    const prevAggPromise = prevStartIso
      ? db.collection('bills').aggregate([
        { $match: prevFilter },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            totalBills: { $sum: 1 },
          },
        },
      ]).toArray()
      : Promise.resolve([]);

    // 3. Payment Method Breakdown in current period
    const paymentAggPromise = db.collection('bills').aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $toLower: { $ifNull: ['$paymentMethod', 'cash'] } },
          amount: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]).toArray();

    // 4. Branch breakdown in current period
    const branchAggPromise = db.collection('bills').aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $toLower: { $ifNull: ['$branch', 'patna'] } },
          amount: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]).toArray();

    // 5. Top Selling Products
    const topItemsPromise = db.collection('bills').aggregate([
      { $match: filter },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productName',
          quantity: { $sum: { $ifNull: ['$items.quantity', 1] } },
          revenue: {
            $sum: {
              $multiply: [
                { $ifNull: ['$items.quantity', 1] },
                { $ifNull: ['$items.price', 0] },
              ],
            },
          },
        },
      },
      { $sort: { quantity: -1, revenue: -1 } },
      { $limit: 10 },
    ]).toArray();

    // 6. Total items sold count in current period
    const totalItemsSoldPromise = db.collection('bills').aggregate([
      { $match: filter },
      { $unwind: '$items' },
      {
        $group: {
          _id: null,
          totalQty: { $sum: { $ifNull: ['$items.quantity', 1] } },
        },
      },
    ]).toArray();

    // 7. Recent Bills (Limit 30)
    const recentBillsPromise = db.collection('bills')
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(30)
      .project({
        billNumber: 1,
        customerName: 1,
        customerPhone: 1,
        total: 1,
        paymentMethod: 1,
        branch: 1,
        createdAt: 1,
        items: 1,
        pdfUrl: 1,
        createdBy: 1,
        discountAmount: 1,
      })
      .toArray();

    // 8. Daily Timeline with Branch Breakdown
    let chartFilter = {};
    if (range === 'all') {
      chartFilter = {};
    } else if (range === '30d' || range === 'this_month') {
      const chartStartIso = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      chartFilter = { createdAt: { $gte: chartStartIso } };
    } else {
      const chartStartIso = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
      chartFilter = { createdAt: { $gte: chartStartIso } };
    }

    const dailyChartPromise = db.collection('bills').aggregate([
      { $match: chartFilter },
      {
        $project: {
          dateStr: { $substrCP: ['$createdAt', 0, 10] },
          total: { $ifNull: ['$total', 0] },
          branch: { $toLower: { $ifNull: ['$branch', 'patna'] } },
        },
      },
      {
        $group: {
          _id: { dateStr: '$dateStr', branch: '$branch' },
          revenue: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.dateStr',
          totalRevenue: { $sum: '$revenue' },
          totalCount: { $sum: '$count' },
          branches: {
            $push: {
              branch: '$_id.branch',
              revenue: '$revenue',
              count: '$count',
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]).toArray();

    // 9. All-Time Lifetime Totals
    const lifetimeAggPromise = db.collection('bills').aggregate([
      {
        $group: {
          _id: null,
          lifetimeRevenue: { $sum: '$total' },
          lifetimeBills: { $sum: 1 },
        },
      },
    ]).toArray();

    // 10. All-Time Top Selling Items (Fallback to always show 10 items if current timeframe has fewer)
    const allTimeTopPromise = db.collection('bills').aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productName',
          quantity: { $sum: { $ifNull: ['$items.quantity', 1] } },
          revenue: {
            $sum: {
              $multiply: [
                { $ifNull: ['$items.quantity', 1] },
                { $ifNull: ['$items.price', 0] },
              ],
            },
          },
        },
      },
      { $sort: { quantity: -1, revenue: -1 } },
      { $limit: 10 },
    ]).toArray();

    // 11. Available Branches
    const branchesPromise = db.collection('bills').distinct('branch');

    const [
      currentAgg,
      prevAgg,
      paymentAgg,
      branchAgg,
      topItems,
      totalItemsSold,
      recentBills,
      dailyChart,
      lifetimeAgg,
      allTimeTop,
      distinctBranches,
    ] = await Promise.all([
      currentAggPromise,
      prevAggPromise,
      paymentAggPromise,
      branchAggPromise,
      topItemsPromise,
      totalItemsSoldPromise,
      recentBillsPromise,
      dailyChartPromise,
      lifetimeAggPromise,
      allTimeTopPromise,
      branchesPromise,
    ]);

    const curr = currentAgg[0] || {
      totalRevenue: 0,
      totalBills: 0,
      totalDiscount: 0,
      totalTax: 0,
      subtotal: 0,
    };
    const prev = prevAgg[0] || { totalRevenue: 0, totalBills: 0 };
    const life = lifetimeAgg[0] || { lifetimeRevenue: 0, lifetimeBills: 0 };

    const totalQty = totalItemsSold[0]?.totalQty || 0;
    const avgBillValue = curr.totalBills > 0 ? Math.round(curr.totalRevenue / curr.totalBills) : 0;
    const prevAvgValue = prev.totalBills > 0 ? Math.round(prev.totalRevenue / prev.totalBills) : 0;

    // Delta calculations
    const revenueGrowth = prev.totalRevenue > 0
      ? Math.round(((curr.totalRevenue - prev.totalRevenue) / prev.totalRevenue) * 100)
      : null;
    const billsGrowth = prev.totalBills > 0
      ? Math.round(((curr.totalBills - prev.totalBills) / prev.totalBills) * 100)
      : null;

    // Format payment methods with percentage
    const formattedPaymentMethods = paymentAgg.map((p) => ({
      method: p._id || 'cash',
      amount: Math.round(p.amount),
      count: p.count,
      percentage: curr.totalRevenue > 0 ? Math.round((p.amount / curr.totalRevenue) * 100) : 0,
    }));

    return NextResponse.json({
      success: true,
      range,
      branch,
      kpis: {
        totalRevenue: Math.round(curr.totalRevenue),
        totalBills: curr.totalBills,
        avgBillValue,
        totalItemsSold: totalQty,
        totalDiscounts: Math.round(curr.totalDiscount),
        totalTax: Math.round(curr.totalTax),
        subtotal: Math.round(curr.subtotal),
        revenueGrowth,
        billsGrowth,
      },
      comparison: {
        prevRevenue: Math.round(prev.totalRevenue),
        prevBills: prev.totalBills,
        prevAvgValue,
      },
      lifetime: {
        totalRevenue: Math.round(life.lifetimeRevenue),
        totalBills: life.lifetimeBills,
      },
      paymentMethods: formattedPaymentMethods,
      branchBreakdown: branchAgg.map((b) => ({
        branch: b._id,
        amount: Math.round(b.amount),
        count: b.count,
        percentage: curr.totalRevenue > 0 ? Math.round((b.amount / curr.totalRevenue) * 100) : 0,
      })),
      topItems: (() => {
        // If current period has at least 10 items, use it
        if (topItems.length >= 10) {
          return topItems.slice(0, 10).map((item) => ({
            name: item._id || 'Unnamed Product',
            quantity: item.quantity,
            revenue: Math.round(item.revenue),
          }));
        }
        // Otherwise, fill remaining slots up to 10 with store's all-time top items
        const existingNames = new Set(topItems.map((it) => it._id));
        const combined = [...topItems];
        for (const item of allTimeTop) {
          if (!existingNames.has(item._id)) {
            combined.push(item);
            existingNames.add(item._id);
          }
          if (combined.length >= 10) break;
        }
        return combined.slice(0, 10).map((item) => ({
          name: item._id || 'Unnamed Product',
          quantity: item.quantity,
          revenue: Math.round(item.revenue),
        }));
      })(),
      dailyChart: dailyChart.map((d) => {
        let patnaRev = 0;
        let gayaRev = 0;
        (d.branches || []).forEach((b) => {
          const rev = Math.round(b.revenue || 0);
          if (b.branch === 'patna') patnaRev = rev;
          if (b.branch === 'gaya') gayaRev = rev;
        });
        return {
          date: d._id,
          revenue: Math.round(d.totalRevenue || 0),
          patnaRevenue: patnaRev,
          gayaRevenue: gayaRev,
          count: d.totalCount || 0,
        };
      }),
      recentBills: recentBills.map((b) => ({
        _id: String(b._id),
        billNumber: b.billNumber,
        customerName: b.customerName || 'Walk-in Customer',
        customerPhone: b.customerPhone || '',
        total: b.total,
        paymentMethod: b.paymentMethod || 'cash',
        branch: b.branch || 'patna',
        createdAt: b.createdAt,
        itemsCount: Array.isArray(b.items) ? b.items.reduce((s, it) => s + (it.quantity || 1), 0) : 0,
        pdfUrl: b.pdfUrl,
        createdBy: b.createdBy || 'Staff',
      })),
      branches: distinctBranches.filter(Boolean),
    });
  } catch (error) {
    console.error('[API /api/pos/billing/insights] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
