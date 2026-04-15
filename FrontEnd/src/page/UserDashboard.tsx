import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector, useAppDispatch } from "../hooks";
import { logoutUser } from "../store/authSlice";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

/* ─── Types ──────────────────────────────────────────────── */
type Booking = {
  id: string; eventId: string; seats: number; status: string;
  createdAt: string;
  event?: { title: string; date: string; location: string; category: string };
};

/* ─── Helpers ────────────────────────────────────────────── */
const STATUS: Record<string, { label: string; cls: string }> = {
  APPROVED:  { label: "Confirmed",  cls: "bg-emerald-100 text-emerald-700" },
  PENDING:   { label: "Pending",    cls: "bg-amber-100 text-amber-700"   },
  REJECTED:  { label: "Rejected",  cls: "bg-rose-100 text-rose-700"     },
  CANCELLED: { label: "Cancelled", cls: "bg-slate-100 text-slate-500"   },
};
const CAT_GRAD: Record<string, string> = {
  tech: "from-blue-600 to-violet-700", music: "from-pink-500 to-red-600",
  sports: "from-emerald-500 to-cyan-600", art: "from-amber-500 to-orange-500",
  "food & drink": "from-yellow-500 to-amber-500", business: "from-slate-600 to-slate-800",
  education: "from-cyan-500 to-blue-600", theater: "from-purple-600 to-indigo-700",
  other: "from-indigo-500 to-purple-500",
};
const catGrad  = (c: string) => CAT_GRAD[c?.toLowerCase()] ?? "from-indigo-500 to-purple-500";
const fmtDate  = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtTime  = (d: string) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const isPast   = (d: string) => new Date(d) < new Date();

/* ─── Sidebar nav items ──────────────────────────────────── */
const NAV = [
  {
    id: "overview", label: "Overview",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    id: "bookings", label: "My Bookings",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
      </svg>
    ),
  },
  {
    id: "profile", label: "My Profile",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

/* ─── Stat Card ──────────────────────────────────────────── */
const Stat = ({ icon, label, value, sub, gradient }: {
  icon: string; label: string; value: string | number; sub?: string; gradient: string;
}) => (
  <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-1.5 text-3xl font-extrabold text-slate-900">{value}</p>
        {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
      </div>
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-xl shadow-sm`}>
        {icon}
      </div>
    </div>
    <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${gradient}`} />
  </div>
);

/* ─── Main Dashboard ─────────────────────────────────────── */
export default function UserDashboard() {
  const navigate          = useNavigate();
  const dispatch          = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user }          = useAppSelector(s => s.auth);

  const [tab,      setTab]      = useState<string>(searchParams.get("tab") ?? "overview");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [sideOpen, setSideOpen] = useState(false);

  /* profile edit state */
  const [name,    setName]    = useState(user?.name  ?? "");
  const [email,   setEmail]   = useState(user?.email ?? "");
  const [saving,  setSaving]  = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);

  const changeTab = (t: string) => {
    setTab(t);
    setSearchParams({ tab: t }, { replace: true });
    setSideOpen(false);
  };

  /* ── fetch bookings ── */
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/bookings/me");
      setBookings(res.data.data || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  /* ── derived stats ── */
  const confirmed  = bookings.filter(b => b.status === "APPROVED").length;
  const pending    = bookings.filter(b => b.status === "PENDING").length;
  const upcoming   = bookings.filter(b => b.event && !isPast(b.event.date)).length;
  const totalSeats = bookings.reduce((s, b) => s + (b.seats ?? 1), 0);

  /* ── save profile ── */
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await apiClient.put("/users/profile", { name, email });
      toast.success("Profile updated ✅");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally { setSaving(false); }
  };

  /* ── logout ── */
  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login");
  };

  /* ── cancel booking ── */
  const openCancelModal = (booking: Booking) => {
    setCancellingBooking(booking);
    setCancelModal(true);
  };

  const confirmCancel = async () => {
    if (!cancellingBooking) return;
    try {
      setSaving(true);
      await apiClient.patch(`/bookings/${cancellingBooking.id}/cancel`);
      toast.success("Booking cancelled");
      setCancelModal(false);
      setCancellingBooking(null);
      fetchBookings();
    } catch {
      toast.error("Cancel failed");
    } finally {
      setSaving(false);
    }
  };

  /* ─────────────────── RENDER ─────────────────────────── */
  return (
    <div className="flex min-h-screen bg-[#F0F2F7]">

      {/* ── Mobile overlay ── */}
      {sideOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSideOpen(false)} />
      )}

      {/* ──────────── Sidebar ──────────── */}
      <aside className={`fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 transition-transform duration-300 md:sticky md:translate-x-0 ${sideOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Logo / user */}
        <div className="border-b border-white/10 px-5 pb-5 pt-6">

          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-sm font-bold text-white">
              {user?.name?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-white/50">{user?.email}</p>
            </div>
          </div>
          <span className="mt-2 inline-flex rounded-full bg-indigo-500/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
            User
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => changeTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                tab === item.id
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              {item.label}
              {item.id === "bookings" && bookings.length > 0 && (
                <span className="ml-auto rounded-full bg-indigo-500/40 px-2 py-0.5 text-[10px] font-bold text-white">
                  {bookings.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="border-t border-white/10 px-3 py-4 space-y-1">
          <button
            onClick={() => navigate("/events")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25" />
            </svg>
            Browse Events
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ──────────── Main Content ──────────── */}
      <div className="flex flex-1 flex-col min-w-0">

        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setSideOpen(s => !s)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 md:hidden">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900">{NAV.find(n => n.id === tab)?.label ?? "Dashboard"}</h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              </p>
            </div>
          </div>
          <button onClick={() => navigate("/events")}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:-translate-y-0.5">
            Browse Events
          </button>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence mode="wait">

            {/* ══════════ OVERVIEW tab ══════════ */}
            {tab === "overview" && (
              <motion.div key="overview"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="space-y-6">

                {/* Welcome banner */}
                <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-indigo-200">Welcome back 👋</p>
                      <h2 className="mt-1 text-2xl font-extrabold">{user?.name}</h2>
                      <p className="mt-1 text-sm text-indigo-200">{user?.email}</p>
                    </div>
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl font-black text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => changeTab("bookings")}
                      className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/30 transition">
                      View Bookings →
                    </button>
                    <button onClick={() => navigate("/events")}
                      className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/30 transition">
                      Browse Events →
                    </button>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Stat icon="🎟️" label="Total Bookings"  value={bookings.length} sub="All time"                gradient="from-indigo-500 to-violet-600" />
                  <Stat icon="✅" label="Confirmed"       value={confirmed}       sub="Approved"               gradient="from-emerald-500 to-teal-600" />
                  <Stat icon="⏳" label="Pending"         value={pending}         sub="Awaiting approval"       gradient="from-amber-500 to-orange-500" />
                  <Stat icon="📅" label="Upcoming"        value={upcoming}        sub="Future events"           gradient="from-blue-500 to-indigo-600" />
                </div>

                {/* Recent bookings */}
                <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h3 className="font-bold text-slate-900">Recent Bookings</h3>
                    <button onClick={() => changeTab("bookings")}
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
                      View all →
                    </button>
                  </div>
                  {loading ? (
                    <div className="space-y-3 p-5">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse flex gap-3">
                          <div className="h-12 w-12 rounded-xl bg-slate-200" />
                          <div className="flex-1 space-y-2">
                            <div className="h-3 w-2/3 rounded bg-slate-200" />
                            <div className="h-2.5 w-1/2 rounded bg-slate-100" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <span className="text-4xl mb-3">🎭</span>
                      <p className="font-semibold text-slate-600">No bookings yet</p>
                      <p className="text-sm text-slate-400 mt-1">Browse events and book your first experience</p>
                      <button onClick={() => navigate("/events")}
                        className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">
                        Browse Events
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {bookings.slice(0, 4).map(b => {
                        const grad = catGrad(b.event?.category ?? "other");
                        const st   = STATUS[b.status] ?? { label: b.status, cls: "bg-slate-100 text-slate-600" };
                        return (
                          <div key={b.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition">
                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-xl`}>
                              🎟️
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-800">{b.event?.title ?? "Event"}</p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                {b.event ? fmtDate(b.event.date) : ""} · {b.seats} seat{b.seats > 1 ? "s" : ""}
                              </p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${st.cls}`}>
                              {st.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ══════════ BOOKINGS tab ══════════ */}
            {tab === "bookings" && (
              <motion.div key="bookings"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="space-y-4">

                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">My Bookings</h2>
                    <p className="text-sm text-slate-500">{bookings.length} total booking{bookings.length !== 1 ? "s" : ""}</p>
                  </div>
                  <button onClick={() => navigate("/events")}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">
                    + Book Event
                  </button>
                </div>

                {loading ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="animate-pulse rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
                        <div className="h-4 w-2/3 bg-slate-200 rounded mb-3" />
                        <div className="h-3 w-1/2 bg-slate-100 rounded" />
                      </div>
                    ))}
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-sm ring-1 ring-slate-100 text-center">
                    <span className="text-5xl mb-4">🎭</span>
                    <p className="text-lg font-bold text-slate-700">No bookings yet</p>
                    <p className="text-sm text-slate-400 mt-1">Your confirmed bookings will appear here</p>
                    <button onClick={() => navigate("/events")}
                      className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
                      Browse Events →
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {bookings.map(b => {
                      const grad    = catGrad(b.event?.category ?? "other");
                      const st      = STATUS[b.status] ?? { label: b.status, cls: "bg-slate-100 text-slate-600" };
                      const eventPast = b.event ? isPast(b.event.date) : false;
                      return (
                        <div key={b.id} className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition hover:shadow-md">
                          {/* Color banner */}
                          <div className={`flex items-center justify-between bg-gradient-to-r ${grad} px-4 py-3`}>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                                {b.event?.category ?? "Event"}
                              </p>
                              <p className="text-sm font-extrabold text-white line-clamp-1 max-w-[180px]">
                                {b.event?.title ?? "Event"}
                              </p>
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${st.cls}`}>
                              {st.label}
                            </span>
                          </div>
                          {/* Details */}
                          <div className="p-4 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25" />
                              </svg>
                              {b.event ? `${fmtDate(b.event.date)} · ${fmtTime(b.event.date)}` : "Date N/A"}
                              {eventPast && <span className="ml-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-400">PAST</span>}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                              </svg>
                              {b.event?.location ?? "Location N/A"}
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-xs font-semibold text-slate-700">
                                🪑 {b.seats} seat{b.seats > 1 ? "s" : ""} booked
                              </span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => navigate(`/events/${b.eventId}`)}
                                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition">
                                  View Event
                                </button>
                                {!eventPast && b.status !== "CANCELLED" && (
                                  <button
                                    onClick={() => openCancelModal(b)}
                                    className="rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition">
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* ══════════ PROFILE tab ══════════ */}
            {tab === "profile" && (
              <motion.div key="profile"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="space-y-5 max-w-2xl">

                {/* Profile card */}
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
                  <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 px-6 py-8 text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-4xl font-black text-white ring-4 ring-white/30">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <p className="mt-3 text-xl font-extrabold text-white">{user?.name}</p>
                    <p className="text-sm text-indigo-200">{user?.email}</p>
                    <span className="mt-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      {user?.role}
                    </span>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-1 divide-y divide-slate-100 border-b border-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {[
                      { label: "Bookings",  value: bookings.length },
                      { label: "Confirmed", value: confirmed },
                      { label: "Seats",     value: totalSeats },
                    ].map(s => (
                      <div key={s.label} className="py-4 text-center">
                        <p className="text-xl font-extrabold text-slate-900">{s.value}</p>
                        <p className="text-[11px] text-slate-400">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Edit form */}
                  <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                    <h3 className="font-bold text-slate-900">Edit Profile</h3>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Full Name</label>
                      <input
                        value={name} onChange={e => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email Address</label>
                      <input
                        type="email" value={email} onChange={e => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button type="submit" disabled={saving}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-70">
                        {saving ? (
                          <><svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Saving…</>
                        ) : "Save Changes"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Account actions */}
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 space-y-3">
                  <h3 className="font-bold text-slate-900">Account</h3>
                  <button onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-100">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>
                    Sign Out of EventHub
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
        {/* ── Cancel Confirmation Modal ── */}
        <AnimatePresence>
          {cancelModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setCancelModal(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                  <svg className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">Cancel Booking?</h3>
                <p className="text-sm text-slate-500 mb-6">
                  Are you sure you want to cancel your booking for <strong className="text-slate-700">"{cancellingBooking?.event?.title}"</strong>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setCancelModal(false)} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    No, Keep it
                  </button>
                  <button
                    onClick={confirmCancel}
                    disabled={saving}
                    className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-rose-700 disabled:opacity-70"
                  >
                    {saving ? "Cancelling..." : "Yes, Cancel"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
