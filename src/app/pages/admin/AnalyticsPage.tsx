import { useState, useEffect, useMemo } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  DollarSign, Calendar, TrendingUp, Award,
  ArrowUpRight, ArrowDownRight, ShoppingBag, Minus,
  RefreshCw,
} from 'lucide-react';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';

// ─── Types ───────────────────────────────────────────────────────────────────

type Period = '7d' | '30d' | '90d' | '12m';

interface BookingRow {
  id: string;
  created_at: string;
  total_price: number;
  status: string;
  tours: { title: string } | null;
}

interface AddonStat {
  name: string;
  totalQty: number;
  totalRevenue: number;
  bookingCount: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getPeriodDates(period: Period) {
  const end = new Date();
  const start = new Date();

  if (period === '7d')       start.setDate(end.getDate() - 7);
  else if (period === '30d') start.setDate(end.getDate() - 30);
  else if (period === '90d') start.setDate(end.getDate() - 90);
  else                        start.setMonth(end.getMonth() - 12);

  const duration = end.getTime() - start.getTime();
  const priorEnd = new Date(start.getTime() - 1);
  const priorStart = new Date(priorEnd.getTime() - duration);

  return { start, end, priorStart, priorEnd };
}

function pctChange(current: number, prior: number): number {
  if (prior === 0) return current > 0 ? 100 : 0;
  return ((current - prior) / prior) * 100;
}

function fmtCurrency(n: number) {
  return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function buildTimeSeries(bookings: BookingRow[], period: Period) {
  const buckets: { label: string; revenue: number; count: number }[] = [];
  const now = new Date();

  if (period === '7d') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
      const day = bookings.filter(b => b.created_at.startsWith(dateStr));
      buckets.push({ label, revenue: day.reduce((s, b) => s + Number(b.total_price), 0), count: day.length });
    }
  } else if (period === '30d') {
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const day = bookings.filter(b => b.created_at.startsWith(dateStr));
      buckets.push({ label, revenue: day.reduce((s, b) => s + Number(b.total_price), 0), count: day.length });
    }
  } else if (period === '90d') {
    for (let i = 12; i >= 0; i--) {
      const wEnd = new Date(now);
      wEnd.setDate(now.getDate() - i * 7);
      const wStart = new Date(wEnd);
      wStart.setDate(wEnd.getDate() - 6);
      const label = wStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const week = bookings.filter(b => {
        const d = new Date(b.created_at);
        return d >= wStart && d <= wEnd;
      });
      buckets.push({ label, revenue: week.reduce((s, b) => s + Number(b.total_price), 0), count: week.length });
    }
  } else {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(now.getMonth() - i);
      const yr = d.getFullYear();
      const mo = d.getMonth();
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const month = bookings.filter(b => {
        const bd = new Date(b.created_at);
        return bd.getFullYear() === yr && bd.getMonth() === mo;
      });
      buckets.push({ label, revenue: month.reduce((s, b) => s + Number(b.total_price), 0), count: month.length });
    }
  }
  return buckets;
}

function buildStatusBreakdown(bookings: BookingRow[]) {
  const counts: Record<string, number> = {};
  bookings.forEach(b => { counts[b.status] = (counts[b.status] || 0) + 1; });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

function buildTopTours(bookings: BookingRow[]) {
  const stats: Record<string, { revenue: number; count: number }> = {};
  bookings.forEach(b => {
    const title = (b as any).tours?.title || 'Unknown Tour';
    if (!stats[title]) stats[title] = { revenue: 0, count: 0 };
    stats[title].revenue += Number(b.total_price);
    stats[title].count += 1;
  });
  return Object.entries(stats)
    .map(([title, s]) => ({ title, ...s }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  confirmed: '#16a34a',
  paid:       '#16a34a',
  pending:    '#d97706',
  cancelled:  '#dc2626',
  completed:  '#2563eb',
};
const DEFAULT_STATUS_COLOR = '#9ca3af';

const PERIODS: { key: Period; label: string }[] = [
  { key: '7d',  label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: '12m', label: 'Last 12 months' },
];

// ─── Custom Tooltip ──────────────────────────────────────────────────────────

function RevenueTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-900 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.dataKey === 'revenue' ? fmtCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('30d');
  const [allBookings, setAllBookings] = useState<BookingRow[]>([]);
  const [addonStats, setAddonStats] = useState<AddonStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [addonsLoading, setAddonsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  useEffect(() => {
    fetchAllBookings();
    fetchAddonStats();
  }, []);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select('id, created_at, total_price, status, tours(title)')
        .order('created_at', { ascending: true });
      if (error) console.error('Error fetching bookings for analytics:', error);
      setAllBookings((data as any) || []);
    } catch (err) {
      console.error('Analytics booking fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAddonStats = async () => {
    try {
      setAddonsLoading(true);
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/analytics/addons`,
        { headers: { Authorization: `Bearer ${publicAnonKey}` } }
      );
      const json = await res.json();
      setAddonStats(json.data || []);
    } catch (err) {
      console.error('Analytics addon fetch error:', err);
    } finally {
      setAddonsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchAllBookings();
    fetchAddonStats();
    setLastRefreshed(new Date());
  };

  // ── Date windows ───────────────────────────────────────────────────────────
  const { start, end, priorStart, priorEnd } = useMemo(() => getPeriodDates(period), [period]);

  const currentBookings = useMemo(
    () => allBookings.filter(b => { const d = new Date(b.created_at); return d >= start && d <= end; }),
    [allBookings, start, end]
  );
  const priorBookings = useMemo(
    () => allBookings.filter(b => { const d = new Date(b.created_at); return d >= priorStart && d <= priorEnd; }),
    [allBookings, priorStart, priorEnd]
  );

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const kpis = useMemo(() => {
    const currRev   = currentBookings.reduce((s, b) => s + Number(b.total_price), 0);
    const priorRev  = priorBookings.reduce((s, b) => s + Number(b.total_price), 0);
    const currCnt   = currentBookings.length;
    const priorCnt  = priorBookings.length;
    const currAvg   = currCnt  > 0 ? currRev  / currCnt  : 0;
    const priorAvg  = priorCnt > 0 ? priorRev / priorCnt : 0;

    const isConfirmed = (b: BookingRow) => ['confirmed', 'paid', 'completed'].includes(b.status);
    const currPaid    = currentBookings.filter(isConfirmed).length;
    const priorPaid   = priorBookings.filter(isConfirmed).length;
    const currRate    = currCnt  > 0 ? (currPaid  / currCnt)  * 100 : 0;
    const priorRate   = priorCnt > 0 ? (priorPaid / priorCnt) * 100 : 0;

    return [
      {
        label: 'Total Revenue', value: fmtCurrency(currRev),
        change: pctChange(currRev, priorRev),
        sub: `Prior: ${fmtCurrency(priorRev)}`,
        icon: DollarSign, iconBg: 'bg-green-50', iconColor: 'text-green-600',
      },
      {
        label: 'Total Bookings', value: currCnt.toString(),
        change: pctChange(currCnt, priorCnt),
        sub: `Prior: ${priorCnt} bookings`,
        icon: Calendar, iconBg: 'bg-blue-50', iconColor: 'text-blue-600',
      },
      {
        label: 'Avg Booking Value', value: fmtCurrency(currAvg),
        change: pctChange(currAvg, priorAvg),
        sub: `Prior: ${fmtCurrency(priorAvg)}`,
        icon: TrendingUp, iconBg: 'bg-purple-50', iconColor: 'text-purple-600',
      },
      {
        label: 'Confirmed Rate', value: `${currRate.toFixed(0)}%`,
        change: pctChange(currRate, priorRate),
        sub: `${currPaid} of ${currCnt} bookings`,
        icon: Award, iconBg: 'bg-orange-50', iconColor: 'text-orange-600',
      },
    ];
  }, [currentBookings, priorBookings]);

  // ── Chart data ─────────────────────────────────────────────────────────────
  const timeSeries    = useMemo(() => buildTimeSeries(currentBookings, period), [currentBookings, period]);
  const statusData    = useMemo(() => buildStatusBreakdown(currentBookings), [currentBookings]);
  const topTours      = useMemo(() => buildTopTours(currentBookings), [currentBookings]);
  const maxTourRev    = topTours[0]?.revenue || 1;

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Loading analytics…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Last refreshed: {lastRefreshed.toLocaleTimeString()}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Period tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              {PERIODS.map(p => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    period === p.key
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* ── KPI Cards ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            const up   = kpi.change > 0;
            const zero = kpi.change === 0;
            const TrendIcon = zero ? Minus : up ? ArrowUpRight : ArrowDownRight;
            return (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 ${kpi.iconBg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${kpi.iconColor}`} />
                  </div>
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    zero  ? 'bg-gray-100 text-gray-500'
                    : up  ? 'bg-green-50 text-green-600'
                          : 'bg-red-50 text-red-600'
                  }`}>
                    <TrendIcon className="w-3 h-3" />
                    {Math.abs(kpi.change).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                <p className="text-xs text-gray-400 mt-1">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        {/* ── Revenue Chart ──────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Revenue Over Time</h2>
              <p className="text-xs text-gray-400 mt-0.5">Total booking value per {period === '90d' ? 'week' : period === '12m' ? 'month' : 'day'}</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block" />
              Revenue
            </div>
          </div>
          {timeSeries.every(b => b.revenue === 0) ? (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No revenue data for this period</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={timeSeries} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ea580c" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false} tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false} tickLine={false}
                  tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                  width={48}
                />
                <Tooltip content={<RevenueTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#ea580c"
                  strokeWidth={2}
                  fill="url(#revenueGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#ea580c' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ── Bookings Chart + Status Breakdown ──────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Bookings bar chart */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Bookings Over Time</h2>
                <p className="text-xs text-gray-400 mt-0.5">Number of bookings per {period === '90d' ? 'week' : period === '12m' ? 'month' : 'day'}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
                Bookings
              </div>
            </div>
            {timeSeries.every(b => b.count === 0) ? (
              <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No bookings in this period</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={timeSeries} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false} tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false} tickLine={false}
                    allowDecimals={false}
                    width={32}
                  />
                  <Tooltip content={<RevenueTooltip />} />
                  <Bar dataKey="count" name="Bookings" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Status donut */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-1">Booking Status</h2>
            <p className="text-xs text-gray-400 mb-4">Current period distribution</p>

            {statusData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No data</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%" cy="50%"
                      innerRadius={45} outerRadius={72}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={STATUS_COLORS[entry.name] || DEFAULT_STATUS_COLOR}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: number, name: string) => [val, name]} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="mt-3 space-y-2">
                  {statusData.map((entry, i) => {
                    const total = statusData.reduce((s, e) => s + e.value, 0);
                    const pct   = total > 0 ? ((entry.value / total) * 100).toFixed(0) : '0';
                    return (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: STATUS_COLORS[entry.name] || DEFAULT_STATUS_COLOR }}
                          />
                          <span className="text-gray-600 capitalize">{entry.name}</span>
                        </div>
                        <span className="font-semibold text-gray-900">{entry.value} <span className="text-gray-400 font-normal">({pct}%)</span></span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Top Tours + Add-on Performance ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Top tours */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Top Tours by Revenue</h2>
                <p className="text-xs text-gray-400 mt-0.5">Selected period</p>
              </div>
              <TrendingUp className="w-5 h-5 text-gray-300" />
            </div>

            {topTours.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Calendar className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">No tour data for this period</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topTours.map((t, i) => {
                  const barPct = maxTourRev > 0 ? (t.revenue / maxTourRev) * 100 : 0;
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-bold text-gray-400 w-5 flex-shrink-0">#{i + 1}</span>
                          <span className="text-sm font-medium text-gray-800 truncate">{t.title}</span>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                          <span className="text-xs text-gray-400">{t.count} booking{t.count !== 1 ? 's' : ''}</span>
                          <span className="text-sm font-bold text-gray-900">{fmtCurrency(t.revenue)}</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-500"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add-on performance */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Add-on Performance</h2>
                <p className="text-xs text-gray-400 mt-0.5">All-time, sorted by revenue</p>
              </div>
              <ShoppingBag className="w-5 h-5 text-gray-300" />
            </div>

            {addonsLoading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : addonStats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <ShoppingBag className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">No add-on data yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="pb-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Add-on</th>
                      <th className="pb-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Qty</th>
                      <th className="pb-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Bookings</th>
                      <th className="pb-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {addonStats.slice(0, 8).map((a, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 font-medium text-gray-800 max-w-[140px] truncate">{a.name}</td>
                        <td className="py-3 text-right text-gray-600">{a.totalQty}</td>
                        <td className="py-3 text-right text-gray-600">{a.bookingCount}</td>
                        <td className="py-3 text-right font-semibold text-gray-900">{fmtCurrency(a.totalRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── Summary footer ─────────────────────────────────────────────── */}
        <div className="bg-gray-50 rounded-xl border border-gray-200 px-6 py-4 flex flex-wrap gap-6 text-sm text-gray-500">
          <span>📊 <strong className="text-gray-700">{allBookings.length}</strong> total bookings all-time</span>
          <span>💰 <strong className="text-gray-700">{fmtCurrency(allBookings.reduce((s, b) => s + Number(b.total_price), 0))}</strong> total revenue all-time</span>
          <span>🧩 <strong className="text-gray-700">{addonStats.length}</strong> distinct add-ons sold</span>
          <span className="ml-auto text-xs text-gray-400">Data from Supabase · KV Store</span>
        </div>

      </div>
    </AdminLayout>
  );
}
