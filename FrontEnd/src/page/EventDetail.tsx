import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector } from "../hooks";
import { toast, ToastContainer } from "react-toastify";
import { motion } from "framer-motion";

/* ─── helpers ────────────────────────────────────────────── */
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
const catGradient = (c: string) => CAT_GRADIENTS[c?.toLowerCase()] ?? "from-indigo-500 via-purple-500 to-pink-500";
const catIcon     = (c: string) => CAT_ICONS[c?.toLowerCase()] ?? "✨";

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return {
    full:     d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    time:     d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    short:    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    isPast:   d < new Date(),
    daysLeft: Math.max(0, Math.ceil((d.getTime() - Date.now()) / 86_400_000)),
  };
};

/* ─── Loading Skeleton ───────────────────────────────────── */
const Skeleton = () => (
  <div className="min-h-screen bg-[#F0F2F7] animate-pulse">
    <div className="h-72 bg-slate-300" />
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-4">
      <div className="h-8 w-2/3 rounded-xl bg-slate-200" />
      <div className="h-4 w-1/3 rounded-lg bg-slate-200" />
      <div className="grid grid-cols-2 gap-4 mt-6">
        {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-200" />)}
      </div>
      <div className="h-40 rounded-2xl bg-slate-200 mt-4" />
    </div>
  </div>
);

/* ─── Info Chip ──────────────────────────────────────────── */
const InfoChip = ({ icon, label, value, sub }: {
  icon: React.ReactNode; label: string; value: string; sub?: string;
}) => (
  <div className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-bold text-slate-900">{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  </div>
);

/* ─── Seat Progress Bar ──────────────────────────────────── */
const SeatBar = ({ booked, capacity }: { booked: number; capacity: number }) => {
  const pct = Math.min((booked / capacity) * 100, 100);
  const col = pct >= 90 ? "bg-rose-500" : pct >= 70 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-medium">
        <span className="text-slate-500">{booked} booked</span>
        <span className="text-slate-500">{capacity - booked} left</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all ${col}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-right text-[10px] text-slate-400">{Math.round(pct)}% filled</p>
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────── */
export default function EventDetailPage() {
  const { id }               = useParams<{ id: string }>();
  const navigate             = useNavigate();
  const { user, isLoggedIn } = useAppSelector(s => s.auth);

  const [event,   setEvent]   = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [copied,  setCopied]  = useState(false);

  /* ── fetch event ─────────────────────────────────────── */
  const fetchEvent = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(false);
      const res  = await apiClient.get("/events");
      const all: any[] = res.data.data || [];
      const found = all.find(e => e.id === id);
      if (!found) { setError(true); return; }
      setEvent(found);
      setSimilar(
        all
          .filter(e => e.id !== id && e.category === found.category && new Date(e.date) > new Date())
          .slice(0, 3)
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  /* ── fetch user booking for this event ───────────────── */
  const fetchUserBooking = useCallback(async () => {
    if (!isLoggedIn || !id) return;
    try {
      const res = await apiClient.get("/bookings/me");
      const mine: any[] = res.data.data || [];
      setBooking(mine.find(b => b.eventId === id && b.status !== "CANCELLED" && b.status !== "REJECTED") ?? null);
    } catch { /* silent */ }
  }, [isLoggedIn, id]);

  useEffect(() => { fetchEvent(); },      [fetchEvent]);
  useEffect(() => { fetchUserBooking(); }, [fetchUserBooking]);

  /* ── share / copy link ───────────────────────────────── */
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── loading / error states ──────────────────────────── */
  if (loading) return <Skeleton />;

  if (error || !event) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F0F2F7] p-8 text-center">
      <div className="text-7xl">😕</div>
      <h2 className="text-2xl font-extrabold text-slate-800">Event Not Found</h2>
      <p className="text-slate-500">This event may have been removed or the link is incorrect.</p>
      <button
        onClick={() => navigate("/events")}
        className="mt-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
      >
        Browse Events
      </button>
    </div>
  );

  /* ── derived values ──────────────────────────────────── */
  const dt          = formatDate(event.date);
  const bookedSeats = event.bookedSeats ?? 0;
  const available   = event.availableSeats ?? (event.capacity - bookedSeats);
  const isSoldOut   = available <= 0;
  const isBooked    = !!booking;
  const gradient    = catGradient(event.category);

  const BOOK_STATE = isBooked
    ? { label: `✓ You're Booked (${booking?.seats} seat${booking.seats > 1 ? "s" : ""})`, disabled: true,  style: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200 cursor-default" }
    : isSoldOut
    ? { label: "Sold Out",    disabled: true,  style: "bg-slate-100 text-slate-400 cursor-not-allowed" }
    : dt.isPast
    ? { label: "Event Ended", disabled: true,  style: "bg-slate-100 text-slate-400 cursor-not-allowed" }
    : !isLoggedIn
    ? { label: "Login to Book", disabled: false, style: `bg-gradient-to-r ${gradient} text-white shadow-lg hover:-translate-y-0.5` }
    : { label: "Book Now →",  disabled: false, style: `bg-gradient-to-r ${gradient} text-white shadow-lg hover:-translate-y-0.5` };

  const handleBookClick = () => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/confirm-booking/${id}`);
      return;
    }
    if (!BOOK_STATE.disabled) {
      navigate(`/confirm-booking/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F7]">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* ── Hero Banner ── */}
      <div
        className={`relative overflow-hidden ${
          event.imageUrl ? "bg-slate-900" : `bg-gradient-to-br ${gradient}`
        }`}
        style={{ minHeight: 300 }}
      >
        {/* Cloudinary image */}
        {event.imageUrl && (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Overlay — pattern for gradient, dark scrim for image */}
        {event.imageUrl ? (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        ) : (
          <>
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
            <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -left-8 -top-8 h-48 w-48 rounded-full bg-black/10" />
          </>
        )}

        {/* Category icon decoration */}
        <div className="absolute right-8 top-8 text-8xl opacity-20">{catIcon(event.category)}</div>

        {/* Back button */}
        <button
          onClick={() => navigate("/events")}
          className="absolute left-4 top-20 flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/30 sm:left-8"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Events
        </button>

        {/* Share button */}
        <button
          onClick={handleShare}
          className="absolute right-4 top-20 flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/30 sm:right-8"
        >
          {copied ? (
            <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg> Copied!</>
          ) : (
            <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" /></svg> Share</>
          )}
        </button>

        {/* Hero content */}
        <div className="relative mx-auto max-w-5xl px-4 pb-8 pt-32 sm:px-8 sm:pt-36">
          {/* Status badges */}
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm ring-1 ring-white/20">
              {catIcon(event.category)} {event.category}
            </span>
            {dt.isPast
              ? <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-white/80">Past Event</span>
              : dt.daysLeft === 0
              ? <span className="rounded-full bg-rose-500/90 px-3 py-1 text-xs font-bold text-white">🔥 Today!</span>
              : dt.daysLeft <= 7
              ? <span className="rounded-full bg-amber-500/90 px-3 py-1 text-xs font-bold text-white">⚡ {dt.daysLeft} days left</span>
              : <span className="rounded-full bg-emerald-500/80 px-3 py-1 text-xs font-semibold text-white">Upcoming</span>
            }
            {isSoldOut  && <span className="rounded-full bg-rose-600/90 px-3 py-1 text-xs font-bold text-white">Sold Out</span>}
            {isBooked   && <span className="rounded-full bg-indigo-500/90 px-3 py-1 text-xs font-bold text-white">✓ Booked</span>}
          </div>

          <h1 className="text-3xl font-extrabold leading-tight text-white drop-shadow-sm sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-2 text-base text-white/80">{dt.full} · {dt.time}</p>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* ── Left — Info ── */}
          <div className="space-y-5 lg:col-span-2">

            {/* Info chips */}
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <InfoChip
                icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>}
                label="Date & Time" value={dt.full} sub={dt.time}
              />
              <InfoChip
                icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>}
                label="Location" value={event.location}
              />
              <InfoChip
                icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>}
                label="Total Capacity" value={`${event.capacity} seats`} sub={`${bookedSeats} already booked`}
              />
              <InfoChip
                icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                label="Price" 
                value={event.price > 0 ? `₹${event.price.toLocaleString("en-IN")}` : "Free Entry"} 
                sub={event.price > 0 ? "Per ticket" : "No charge for booking"}
              />
            </motion.div>

            {/* About */}
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
            >
              <h2 className="mb-3 text-base font-bold text-slate-900">About This Event</h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Join us for an incredible <strong>{event.category}</strong> experience —{" "}
                <em>{event.title}</em>, happening on <strong>{dt.full}</strong> at{" "}
                <strong>{event.location}</strong>.<br /><br />
                This event offers {event.capacity} seats for enthusiasts, professionals, and curious minds.
                {!dt.isPast && available > 0 && (
                  <> Don't miss out — only <strong className="text-rose-600">{available} seats</strong> remaining!</>
                )}
              </p>

              {/* Map link */}
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                <svg className="h-10 w-10 shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
                </svg>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Venue</p>
                  <p className="text-sm font-bold text-slate-900">{event.location}</p>
                </div>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="ml-auto rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  View Map →
                </a>
              </div>
            </motion.div>

            {/* Seat availability */}
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Seat Availability</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${isSoldOut ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>
                  {isSoldOut ? "Sold Out" : `${available} available`}
                </span>
              </div>
              <SeatBar booked={bookedSeats} capacity={event.capacity} />

              {/* Attendee avatar stack */}
              {bookedSeats > 0 && (
                <div className="mt-4 flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(5, bookedSeats))].map((_, i) => (
                      <div
                        key={i}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-sm"
                        style={{ background: `hsl(${(i * 60) + 220} 70% 55%)` }}
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {bookedSeats} {bookedSeats === 1 ? "person" : "people"}
                    </span>{" "}
                    {bookedSeats === 1 ? "has" : "have"} booked this event
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Right — Sticky booking panel ── */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
              className="sticky top-24 space-y-4"
            >
              {/* Booking card */}
              <div className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-100">
                <div className={`bg-gradient-to-br ${gradient} px-5 py-4`}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">Price per seat</p>
                  <p className="text-3xl font-extrabold text-white">
                    {event.price > 0 ? `₹${event.price.toLocaleString("en-IN")}` : "FREE"}
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">No payment required</p>
                </div>

                <div className="p-5 space-y-4">
                  {/* Countdown */}
                  {!dt.isPast && dt.daysLeft > 0 && (
                    <div className="rounded-xl bg-amber-50 px-4 py-3 text-center ring-1 ring-amber-100">
                      <p className="text-xs font-medium text-amber-600">Event starts in</p>
                      <p className="text-2xl font-extrabold text-amber-700">{dt.daysLeft} day{dt.daysLeft !== 1 ? "s" : ""}</p>
                    </div>
                  )}
                  {!dt.isPast && dt.daysLeft === 0 && (
                    <div className="rounded-xl bg-rose-50 px-4 py-3 text-center ring-1 ring-rose-100">
                      <p className="text-xl font-extrabold text-rose-600">🔥 Happening Today!</p>
                    </div>
                  )}

                  {/* Seat mini-bar */}
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="text-slate-500">Seats filled</span>
                      <span className={`font-bold ${isSoldOut ? "text-rose-600" : "text-emerald-600"}`}>
                        {isSoldOut ? "SOLD OUT" : `${available} left`}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${isSoldOut ? "bg-rose-500" : "bg-emerald-500"}`}
                        style={{ width: `${Math.min((bookedSeats / event.capacity) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Current booking status */}
                  {isBooked && (
                    <div className="rounded-xl bg-indigo-50 px-4 py-3 ring-1 ring-indigo-100">
                      <p className="text-xs font-semibold text-indigo-600">Your Booking</p>
                      <p className="text-sm font-bold text-indigo-700 mt-0.5">
                        {booking?.seats} seat{booking?.seats > 1 ? "s" : ""} ·{" "}
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          booking?.status === "APPROVED" ? "bg-emerald-100 text-emerald-700"
                          : booking?.status === "PENDING" ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                        }`}>
                          {booking?.status}
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Book Now button */}
                  <button
                    onClick={handleBookClick}
                    disabled={BOOK_STATE.disabled}
                    className={`w-full rounded-xl py-3.5 text-sm font-bold transition-all duration-200 ${BOOK_STATE.style}`}
                  >
                    {BOOK_STATE.label}
                  </button>

                  {!isLoggedIn && (
                    <p className="text-center text-xs text-slate-400">
                      <button
                        onClick={() => navigate("/register")}
                        className="text-indigo-600 underline underline-offset-2"
                      >
                        Create a free account
                      </button>{" "}to book events
                    </p>
                  )}
                </div>
              </div>

              {/* Quick info card */}
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 space-y-2.5">
                {[
                  { icon: "📅", label: "Date",     value: dt.short         },
                  { icon: "🕐", label: "Time",     value: dt.time          },
                  { icon: "📍", label: "Location", value: event.location   },
                  { icon: "🏷️", label: "Category", value: event.category  },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">{r.icon} {r.label}</span>
                    <span className="font-semibold text-slate-700 truncate max-w-[130px]">{r.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Similar Events ── */}
        {similar.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mt-10"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Similar Events</h2>
              <button
                onClick={() => navigate("/events")}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all →
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {similar.map(ev => {
                const evDt   = formatDate(ev.date);
                const evGrad = catGradient(ev.category);
                return (
                  <button
                    key={ev.id}
                    onClick={() => navigate(`/events/${ev.id}`)}
                    className="group overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className={`relative flex h-28 items-end bg-gradient-to-br ${evGrad} p-4`}>
                      <div className="absolute right-3 top-3 text-3xl opacity-20">{catIcon(ev.category)}</div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-white/70">{evDt.short}</p>
                        <p className="text-sm font-bold text-white line-clamp-2 leading-tight">{ev.title}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <p className="text-xs text-slate-500">{ev.location}</p>
                      <span className="text-xs font-semibold text-indigo-600 group-hover:underline">View →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
