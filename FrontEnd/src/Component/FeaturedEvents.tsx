import { useEffect, useState, useCallback } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector } from "../hooks";
import { motion } from "framer-motion";

/* ─── Category Helpers ───────────────────────────────────── */
const CAT_GRADIENTS: Record<string, string> = {
  tech:           "from-blue-600 via-indigo-600 to-violet-700",
  music:          "from-pink-500 via-rose-500 to-red-600",
  sports:         "from-emerald-500 via-teal-500 to-cyan-600",
  art:            "from-amber-500 via-orange-500 to-red-500",
  "food & drink": "from-yellow-500 via-amber-500 to-orange-500",
  business:       "from-slate-600 via-slate-700 to-slate-800",
  education:      "from-cyan-500 via-sky-500 to-blue-600",
  theater:        "from-purple-600 via-violet-600 to-indigo-700",
  other:          "from-indigo-500 via-purple-500 to-pink-500",
};
const CAT_ICONS: Record<string, string> = {
  tech: "💻", music: "🎵", sports: "⚽", art: "🎨",
  "food & drink": "🍽️", business: "💼", education: "📚",
  theater: "🎭", other: "✨",
};
const catKey = (c: string) => c?.toLowerCase() ?? "other";
const catGradient = (c: string) => CAT_GRADIENTS[catKey(c)] ?? CAT_GRADIENTS.other;
const catIcon     = (c: string) => CAT_ICONS[catKey(c)]     ?? "✨";

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const formatTime = (d: string) =>
  new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

/* ─── Skeleton Card ──────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
    <div className="h-52 bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="h-3 w-1/3 rounded-full bg-slate-200" />
      <div className="h-5 w-3/4 rounded-lg bg-slate-200" />
      <div className="h-3 w-1/2 rounded-full bg-slate-100" />
      <div className="mt-4 h-10 rounded-xl bg-slate-200" />
    </div>
  </div>
);

/* ─── Feature Card ───────────────────────────────────────── */
const FeaturedCard = ({
  event, isBooked, onBook, index,
}: {
  event: any; isBooked: boolean; onBook: (e: any) => void; index: number;
}) => {
  const available  = event.availableSeats ?? (event.capacity - (event.bookedSeats ?? 0));
  const isSoldOut  = available <= 0;
  const isPast     = new Date(event.date) < new Date();
  const fillPct    = Math.min(((event.bookedSeats ?? 0) / event.capacity) * 100, 100);
  const gradient   = catGradient(event.category);
  const navigate   = useNavigate();

  const BOOK = isBooked
    ? { label: "✓ Already Booked",  disabled: true,  cls: "cursor-default bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200" }
    : isSoldOut
    ? { label: "Sold Out",           disabled: true,  cls: "cursor-not-allowed bg-slate-100 text-slate-400" }
    : isPast
    ? { label: "Event Ended",        disabled: true,  cls: "cursor-not-allowed bg-slate-100 text-slate-400" }
    : { label: "Book Now →",         disabled: false, cls: `bg-gradient-to-r ${gradient} text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg` };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(index * 0.1, 0.4), duration: 0.45, ease: "easeOut" }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-indigo-100"
    >
      {/* ── Image / Banner ── */}
      <div
        className={`relative h-52 cursor-pointer overflow-hidden ${
          event.imageUrl ? "bg-slate-900" : `bg-gradient-to-br ${gradient}`
        }`}
        onClick={() => navigate(`/events/${event.id}`)}
      >
        {event.imageUrl && (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        
        {/* Gradient overlay */}
        <div className={`absolute inset-0 ${
          event.imageUrl
            ? "bg-gradient-to-t from-black/65 via-black/10 to-transparent"
            : "bg-gradient-to-t from-black/20 to-transparent"
        }`} />

        {/* Decorative circles (hidden when image exists) */}
        {!event.imageUrl && (
          <>
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -left-4 -bottom-4 h-24 w-24 rounded-full bg-black/10" />
          </>
        )}

        {/* Large icon (hidden when image exists) */}
        {!event.imageUrl && (
          <div className="absolute right-4 top-4 text-7xl opacity-20">{catIcon(event.category)}</div>
        )}

        {/* Top-left: category badge */}
        <span className={`absolute left-3 top-3 rounded-full bg-gradient-to-r ${gradient} px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm`}>
          {catIcon(event.category)} {event.category}
        </span>

        {/* Top-right: status badge */}
        {isPast ? (
          <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-semibold text-white/80 backdrop-blur-sm">Past</span>
        ) : isSoldOut ? (
          <span className="absolute right-3 top-3 rounded-full bg-rose-500/90 px-2.5 py-1 text-[10px] font-bold text-white">Sold Out</span>
        ) : isBooked ? (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white">✓ Booked</span>
        ) : null}

        {/* Bottom: date + time */}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between px-4 pb-3 pt-10">
          <div>
            <p className="text-[11px] font-medium text-white/70">📅 {formatDate(event.date)}</p>
            <p className="text-sm font-bold text-white">🕐 {formatTime(event.date)}</p>
          </div>
          <div className="rounded-xl bg-black/40 px-2.5 py-1.5 text-center backdrop-blur-sm">
            <p className="text-[10px] text-white/70">Seats left</p>
            <p className={`text-sm font-extrabold ${available === 0 ? "text-rose-400" : "text-white"}`}>{available}</p>
          </div>
        </div>
      </div>

      {/* ── Card Body ── */}
      <div className="flex flex-1 flex-col p-5">
        <h3
          onClick={() => navigate(`/events/${event.id}`)}
          className="line-clamp-2 cursor-pointer text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 hover:underline underline-offset-2"
        >
          {event.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
          <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <span className="truncate">{event.location}</span>
        </p>

        {/* Seat progress bar */}
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[10px] text-slate-400">
            <span>Capacity</span>
            <span className={`font-semibold ${fillPct >= 90 ? "text-rose-500" : fillPct >= 70 ? "text-amber-500" : "text-emerald-500"}`}>
              {Math.round(fillPct)}% filled
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${fillPct >= 90 ? "bg-rose-500" : fillPct >= 70 ? "bg-amber-500" : "bg-emerald-500"}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {/* Book button */}
        <button
          onClick={() => onBook(event)}
          disabled={BOOK.disabled}
          className={`mt-4 w-full rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${BOOK.cls}`}
        >
          {BOOK.label}
        </button>
      </div>
    </motion.div>
  );
};

/* ─── Main FeaturedEvents Component ─────────────────────── */
const FeaturedEvents = () => {
  const navigate             = useNavigate();
  const { user, isLoggedIn } = useAppSelector(s => s.auth);

  const [events,   setEvents]   = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);

  /* ── Fetch events (first 6 upcoming) ── */
  const fetchEvents = useCallback(async () => {
    try {
      const res  = await apiClient.get("/events");
      const all  = res.data.data || [];
      // Show first 6 upcoming events; if fewer than 6 upcoming, fill with any
      const upcoming = all.filter((e: any) => new Date(e.date) > new Date());
      setEvents((upcoming.length >= 6 ? upcoming : all).slice(0, 6));
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  /* ── Fetch user bookings (only if logged in) ── */
  const fetchBookings = useCallback(async () => {
    if (!isLoggedIn || !user?.id) return;
    try {
      const res = await apiClient.get("/bookings/me");
      setBookings(res.data.data || []);
    } catch { /* silent */ }
  }, [isLoggedIn, user?.id]);

  useEffect(() => { fetchEvents(); },   [fetchEvents]);
  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  /* ── Book Now click handler ── */
  const handleBook = (event: any) => {
    if (!isLoggedIn) {
      // Not logged in → send to login with redirect back to confirm-booking
      navigate(`/login?redirect=/confirm-booking/${event.id}`);
      return;
    }
    // Logged in → go to confirm-booking page (same flow as EventLists + EventDetail)
    navigate(`/confirm-booking/${event.id}`);
  };

  const isBooked = (eventId: string) => bookings.some(b => b.eventId === eventId && b.status !== "CANCELLED" && b.status !== "REJECTED");

  return (
    <section className="bg-slate-50 py-20 px-4">
      <div className="mx-auto max-w-7xl">

        {/* ── Section Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="mb-3 inline-block rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Handpicked for You
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Featured{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Events
              </span>
            </h2>
            <p className="mt-2 text-slate-500">
              Trending experiences — click any event to see full details and book
            </p>
          </div>
          <NavLink
            to="/events"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-800"
          >
            View all events
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </NavLink>
        </motion.div>

        {/* ── Cards Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-5xl mb-4">🎭</p>
            <p className="text-slate-500 text-lg font-medium">No events yet</p>
            <p className="text-slate-400 text-sm mt-1">Check back soon for amazing experiences</p>
            <NavLink to="/events" className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
              Browse Events
            </NavLink>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event, i) => (
              <FeaturedCard
                key={event.id}
                event={event}
                isBooked={isBooked(event.id)}
                onBook={handleBook}
                index={i}
              />
            ))}
          </div>
        )}

        {/* ── CTA banner at bottom ── */}
        {!loading && events.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 flex flex-col items-center gap-3 text-center"
          >
            <p className="text-slate-500 text-sm">
              {isLoggedIn
                ? "Ready to explore more? Browse our full catalogue."
                : "Create a free account to book events instantly."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <NavLink to="/events"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:-translate-y-0.5">
                Browse All Events →
              </NavLink>
              {!isLoggedIn && (
                <NavLink to="/register"
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100">
                  Sign Up Free
                </NavLink>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default FeaturedEvents;