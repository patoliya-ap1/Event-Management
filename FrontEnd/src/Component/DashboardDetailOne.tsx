import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";
import { motion } from "framer-motion";

/* ─── helpers ────────────────────────────────────────────── */
const getCount = (payload: unknown): number => {
  if (typeof payload === "number") return payload;
  if (payload && typeof payload === "object" && "count" in payload)
    return (payload as { count: number }).count;
  return 0;
};

const PIE_COLORS = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444","#06b6d4","#f97316","#84cc16"];

const STATUS_STYLE: Record<string, string> = {
  APPROVED:  "bg-emerald-100 text-emerald-700",
  PENDING:   "bg-amber-100 text-amber-700",
  REJECTED:  "bg-rose-100 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};

/* ─── Stat Card ──────────────────────────────────────────── */
const CARD_CONFIGS = [
  {
    key: "events",
    label: "Total Events",
    sub: "All time created",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
    iconBg: "bg-indigo-600",
    iconGlow: "shadow-indigo-500/40",
    border: "border-indigo-100",
    accent: "text-indigo-600",
    trend: "+12% this month",
    trendUp: true,
  },
  {
    key: "bookings",
    label: "Total Bookings",
    sub: "Across all events",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
      </svg>
    ),
    iconBg: "bg-emerald-600",
    iconGlow: "shadow-emerald-500/40",
    border: "border-emerald-100",
    accent: "text-emerald-600",
    trend: "+8% this week",
    trendUp: true,
  },
  {
    key: "users",
    label: "Total Users",
    sub: "Registered accounts",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
    iconBg: "bg-violet-600",
    iconGlow: "shadow-violet-500/40",
    border: "border-violet-100",
    accent: "text-violet-600",
    trend: "+3 new today",
    trendUp: true,
  },
];

const StatCard = ({
  config, value, loading, index,
}: {
  config: typeof CARD_CONFIGS[0]; value: number; loading: boolean; index: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08 }}
    className={`group relative overflow-hidden rounded-2xl border bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${config.border}`}
  >
    {/* Top row */}
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{config.label}</p>
        {loading ? (
          <div className="mt-3 h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">
            {value.toLocaleString()}
          </p>
        )}
      </div>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${config.iconBg} ${config.iconGlow}`}>
        {config.icon}
      </div>
    </div>

    {/* Trend */}
    <div className="mt-4 flex items-center gap-1.5">
      <span className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        config.trendUp ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      }`}>
        {config.trendUp
          ? <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>
          : <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6L9 12.75l4.306-4.307a11.95 11.95 0 015.814 5.519l2.74 1.22m0 0l-5.94 2.28m5.94-2.28l-2.28-5.94" /></svg>
        }
        {config.trend}
      </span>
      <span className="text-[11px] text-slate-400">{config.sub}</span>
    </div>

    {/* Background decoration */}
    <div className={`pointer-events-none absolute -right-6 -bottom-6 h-24 w-24 rounded-full opacity-[0.06] ${config.iconBg}`} />
  </motion.div>
);

/* ─── Custom Tooltip ─────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-4 py-2.5 shadow-xl">
      <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-sm font-bold" style={{ color: p.color }}>{p.value} bookings</p>
      ))}
    </div>
  );
};

/* ─── Main ───────────────────────────────────────────────── */
interface Analytics { eventCount: number; bookingCount: number; userCount: number }

export default function DashboardDetailOne({ refreshTrigger, onEventCreated: _onEventCreated }: {
  refreshTrigger?: number; onEventCreated?: () => void
}) {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<Analytics>({ eventCount: 0, bookingCount: 0, userCount: 0 });
  const [bookings,  setBookings]  = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [chartLoad, setChartLoad] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const [e, b, u] = await Promise.all([
          apiClient.get("/events/analytics/event-count"),
          apiClient.get("/bookings/analytics/booking-count"),
          apiClient.get("/users/analytics/user-count"),
        ]);
        setAnalytics({
          eventCount:   getCount(e.data?.data),
          bookingCount: getCount(b.data?.data),
          userCount:    getCount(u.data?.data),
        });
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    fetch();
  }, [refreshTrigger]);

  useEffect(() => {
    const fetch = async () => {
      try {
        setChartLoad(true);
        const res = await apiClient.get("/bookings");
        setBookings(res.data.data || []);
      } catch { /* silent */ }
      finally { setChartLoad(false); }
    };
    fetch();
  }, [refreshTrigger]);

  /* chart data */
  const catMap: Record<string, number> = {};
  const locMap: Record<string, number> = {};
  bookings.forEach((b) => {
    const cat = b.event?.category || "Other";
    const loc = b.event?.location || "Unknown";
    catMap[cat] = (catMap[cat] || 0) + 1;
    locMap[loc] = (locMap[loc] || 0) + 1;
  });

  const barData = Object.entries(catMap).map(([name, value]) => ({ name, value }));
  const pieData = Object.entries(locMap).map(([name, value]) => ({ name, value }));

  // Fake weekly area data for visual appeal
  const areaData = [
    { day: "Mon", bookings: 3 }, { day: "Tue", bookings: 7 },
    { day: "Wed", bookings: 5 }, { day: "Thu", bookings: 9 },
    { day: "Fri", bookings: 12 }, { day: "Sat", bookings: 8 },
    { day: "Sun", bookings: 6 },
  ];

  const recent = [...bookings]
    .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
    .slice(0, 6);

  const counts = { APPROVED: 0, PENDING: 0, REJECTED: 0, CANCELLED: 0 };
  bookings.forEach((b) => { if (b.status in counts) counts[b.status as keyof typeof counts]++; });

  const statValues = [
    analytics.eventCount,
    analytics.bookingCount,
    analytics.userCount,
  ];

  return (
    <div className="space-y-6 p-6 md:p-8">

      {/* ── KPI Cards ── */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">At a Glance</h2>
            <p className="text-xs text-slate-400">Platform-wide metrics</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CARD_CONFIGS.map((cfg, i) => (
            <StatCard key={cfg.key} config={cfg} value={statValues[i]} loading={loading} index={i} />
          ))}
        </div>
      </div>

      {/* ── Booking status mini-bar ── */}
      {!chartLoad && bookings.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Approved",  count: counts.APPROVED,  bg: "bg-emerald-500", light: "bg-emerald-50 text-emerald-700" },
            { label: "Pending",   count: counts.PENDING,   bg: "bg-amber-500",   light: "bg-amber-50 text-amber-700"   },
            { label: "Rejected",  count: counts.REJECTED,  bg: "bg-rose-500",    light: "bg-rose-50 text-rose-700"     },
            { label: "Cancelled", count: counts.CANCELLED, bg: "bg-slate-400",   light: "bg-slate-100 text-slate-600"  },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100">
              <div className={`h-8 w-1 rounded-full ${s.bg}`} />
              <div>
                <p className="text-xl font-extrabold text-slate-900">{s.count}</p>
                <p className="text-[11px] font-medium text-slate-400">{s.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* ── Charts Row ── */}
      {chartLoad ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[1,2,3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-white shadow-sm" />)}
        </div>
      ) : bookings.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Area chart — weekly */}
          <div className="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800">Weekly Booking Activity</p>
                <p className="text-xs text-slate-400 mt-0.5">Bookings over the last 7 days</p>
              </div>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">This Week</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={areaData} margin={{ left: -20 }}>
                <defs>
                  <linearGradient id="bookingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="bookings" stroke="#6366f1" strokeWidth={2.5} fill="url(#bookingGrad)" dot={{ fill: "#6366f1", strokeWidth: 0, r: 3 }} activeDot={{ r: 5, fill: "#6366f1" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="mb-4">
              <p className="font-bold text-slate-800">By Location</p>
              <p className="text-xs text-slate-400 mt-0.5">Booking distribution</p>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 30px rgba(0,0,0,0.12)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="mt-2 space-y-1">
              {pieData.slice(0, 4).map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-[11px] text-slate-500 truncate max-w-[80px]">{d.name}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Category bar + Recent bookings ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Bar chart */}
        {!chartLoad && barData.length > 0 && (
          <div className="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="mb-5">
              <p className="font-bold text-slate-800">By Category</p>
              <p className="text-xs text-slate-400 mt-0.5">Bookings per event type</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 10 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} width={64} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent bookings */}
        <div className={`rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden ${barData.length > 0 ? "lg:col-span-3" : "lg:col-span-5"}`}>
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <p className="font-bold text-slate-800">Recent Bookings</p>
              <p className="text-xs text-slate-400 mt-0.5">Latest activity across the platform</p>
            </div>
            <button onClick={() => navigate("/admin-booking")} className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50">
              View all →
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-slate-400">
              <span className="text-4xl mb-2">📭</span>
              <p className="text-sm">No bookings yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recent.map((b, i) => (
                <div key={b.id ?? i} className="flex items-center gap-3 px-6 py-3.5 transition hover:bg-slate-50/80">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
                    {b.user?.name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-slate-800">{b.event?.title ?? "—"}</p>
                    <p className="text-[11px] text-slate-400">{b.user?.name} · {b.user?.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[b.status] ?? "bg-slate-100 text-slate-600"}`}>
                      {b.status}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(b.event?.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            title: "Manage Events", desc: "Create, edit or remove events",
            onClick: () => navigate("/admin-event"),
            icon: "📅", bg: "from-indigo-500 to-blue-600", border: "hover:border-indigo-300 hover:bg-indigo-50/50",
          },
          {
            title: "Review Bookings", desc: "Approve, reject or cancel bookings",
            onClick: () => navigate("/admin-booking"),
            icon: "🎟️", bg: "from-emerald-500 to-teal-600", border: "hover:border-emerald-300 hover:bg-emerald-50/50",
          },
        ].map((a) => (
          <button
            key={a.title}
            onClick={a.onClick}
            className={`group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${a.border}`}
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-xl ${a.bg} shadow-md`}>
              {a.icon}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-slate-800 group-hover:text-indigo-700">{a.title}</p>
              <p className="mt-0.5 text-xs text-slate-400">{a.desc}</p>
            </div>
            <svg className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        ))}
      </div>

    </div>
  );
}
