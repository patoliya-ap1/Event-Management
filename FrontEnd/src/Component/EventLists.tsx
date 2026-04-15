import { useEffect, useMemo, useState, useCallback } from "react";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector } from "../hooks";
import { toast, ToastContainer } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";

/* ─── Types ──────────────────────────────────────────────── */
interface Event {
  id: string;
  title: string;
  location: string;
  category: string;
  date: string;
  capacity: number;
  bookedSeats?: number;
  availableSeats?: number;
  imageUrl?: string | null;
}
interface Booking { eventId: string; status: string }

/* ─── Constants ──────────────────────────────────────────── */
const CATEGORIES = ["All", "Tech", "Music", "Sports", "Art", "Food & Drink", "Business", "Education", "Theater", "Other"];

// Deterministic gradient per category
const CAT_GRADIENTS: Record<string, string> = {
  tech:        "from-blue-600 via-indigo-600 to-violet-700",
  music:       "from-pink-500 via-rose-500 to-red-600",
  sports:      "from-emerald-500 via-teal-500 to-cyan-600",
  art:         "from-amber-500 via-orange-500 to-red-500",
  "food & drink": "from-yellow-500 via-amber-500 to-orange-500",
  business:    "from-slate-600 via-slate-700 to-slate-800",
  education:   "from-cyan-500 via-sky-500 to-blue-600",
  theater:     "from-purple-600 via-violet-600 to-indigo-700",
  other:       "from-indigo-500 via-purple-500 to-pink-500",
};
const catGradient = (c: string) => CAT_GRADIENTS[c?.toLowerCase()] ?? "from-indigo-500 via-purple-500 to-pink-500";

// Category icon
const CAT_ICON: Record<string, string> = {
  tech: "💻", music: "🎵", sports: "⚽", art: "🎨", "food & drink": "🍽️",
  business: "💼", education: "📚", theater: "🎭", other: "✨",
};
const catIcon = (c: string) => CAT_ICON[c?.toLowerCase()] ?? "✨";

// Format date nicely
const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return {
    day:   d.toLocaleDateString("en-IN", { weekday: "short" }),
    date:  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    year:  d.getFullYear(),
    time:  d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    isPast: d < new Date(),
  };
};

/* ─── Skeleton Card ─────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 animate-pulse">
    <div className="h-44 bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="h-5 w-3/4 rounded-lg bg-slate-200" />
      <div className="h-3 w-1/2 rounded-lg bg-slate-100" />
      <div className="h-3 w-2/3 rounded-lg bg-slate-100" />
      <div className="mt-4 h-9 w-full rounded-xl bg-slate-200" />
    </div>
  </div>
);

/* ─── Event Card ─────────────────────────────────────────── */
const EventCard = ({
  event, isBooked, onBook, index,
}: {
  event: Event; isBooked: boolean; onBook: (e: Event) => void; index: number;
}) => {
  const available    = event.availableSeats ?? (event.capacity - (event.bookedSeats ?? 0));
  const isSoldOut    = available <= 0;
  const fillPercent  = Math.min(((event.bookedSeats ?? 0) / event.capacity) * 100, 100);
  const dt           = formatDate(event.date);
  const gradient     = catGradient(event.category);
  const icon         = catIcon(event.category);
  const navigate     = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.3 }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-indigo-100"
    >
      {/* Clickable header area → detail page */}
      <div className="cursor-pointer" onClick={() => navigate(`/events/${event.id}`)}>
      {/* Card image / visual header */}
      <div className={`relative flex h-44 items-end overflow-hidden ${
        event.imageUrl ? "bg-slate-900" : `bg-gradient-to-br ${gradient}`
      }`}>
        {/* Cloudinary image (when available) */}
        {event.imageUrl && (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Gradient overlay — always shown so text/badges stay readable */}
        <div className={`absolute inset-0 ${
          event.imageUrl
            ? "bg-gradient-to-t from-black/70 via-black/20 to-transparent"
            : "bg-gradient-to-t from-black/40 to-transparent"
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
          <div className="absolute right-4 top-4 text-5xl opacity-30">{icon}</div>
        )}

        {/* Status badges */}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {dt.isPast ? (
            <span className="rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm">
              Past
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              Upcoming
            </span>
          )}
          {isBooked && (
            <span className="rounded-full bg-indigo-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              ✓ Booked
            </span>
          )}
          {isSoldOut && !isBooked && (
            <span className="rounded-full bg-rose-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              Sold Out
            </span>
          )}
        </div>

        {/* Category chip */}
        <div className="absolute right-3 bottom-3">
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm ring-1 ring-white/20">
            {event.category}
          </span>
        </div>

        {/* Date panel at bottom */}
        <div className="relative z-10 flex w-full items-end justify-between bg-gradient-to-t from-black/50 px-4 pb-3 pt-8">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-white/70">{dt.day} · {dt.year}</p>
            <p className="text-lg font-extrabold text-white leading-none">{dt.date}</p>
          </div>
          <p className="text-sm font-semibold text-white/90">{dt.time}</p>
        </div>
      </div>

      </div>  {/* end clickable header */}

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <h3
          onClick={() => navigate(`/events/${event.id}`)}
          className="line-clamp-2 cursor-pointer text-[15px] font-bold leading-snug text-slate-900 group-hover:text-indigo-700 transition-colors hover:underline underline-offset-2">
          {event.title}
        </h3>

        {/* Location */}
        <div className="mt-2 flex items-center gap-1.5 text-slate-500">
          <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <span className="text-xs font-medium truncate">{event.location}</span>
        </div>

        {/* Price badge */}
        <div className="mt-2">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200">
            {event.price > 0 ? `₹${event.price.toLocaleString("en-IN")}` : "FREE"}
          </span>
        </div>

        {/* Capacity progress */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">Availability</span>
            <span className={`text-[11px] font-bold ${
              fillPercent >= 90 ? "text-rose-500" : fillPercent >= 70 ? "text-amber-500" : "text-emerald-500"
            }`}>
              {available} left
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                fillPercent >= 90 ? "bg-rose-500" : fillPercent >= 70 ? "bg-amber-500" : "bg-emerald-500"
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400">{event.bookedSeats ?? 0} of {event.capacity} seats booked</p>
        </div>

        {/* Book button */}
        <button
          onClick={() => !isBooked && !isSoldOut && !dt.isPast && onBook(event)}
          disabled={isBooked || isSoldOut || dt.isPast}
          className={`mt-4 w-full rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${
            isBooked
              ? "cursor-default bg-indigo-50 text-indigo-500 ring-1 ring-indigo-200"
              : isSoldOut || dt.isPast
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : "bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 active:scale-95"
          }`}
        >
          {isBooked ? "✓ Already Booked" : isSoldOut ? "Sold Out" : dt.isPast ? "Event Ended" : "Book Now →"}
        </button>
      </div>
    </motion.div>
  );
};

/* ─── Filter / Search Bar ───────────────────────────────── */
const FilterBar = ({
  search, setSearch, category, setCategory, location, setLocation,
  locations, resultCount, totalCount,
}: {
  search: string; setSearch: (v: string) => void;
  category: string; setCategory: (v: string) => void;
  location: string; setLocation: (v: string) => void;
  locations: string[]; resultCount: number; totalCount: number;
}) => (
  <div className="sticky top-16 z-20 border-b border-slate-200/60 bg-white/80 px-4 py-4 backdrop-blur-md md:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by name…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 shadow-sm"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Location filter */}
        <div className="relative">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 shadow-sm appearance-none cursor-pointer min-w-[140px]"
          >
            <option value="">All Locations</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {/* Result count */}
        <div className="hidden shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-500 sm:block">
          <span className="font-bold text-slate-800">{resultCount}</span> / {totalCount} events
        </div>
      </div>

      {/* Category pills */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c === "All" ? "" : c)}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              (c === "All" && !category) || category === c
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
            }`}
          >
            {catIcon(c.toLowerCase())} {c}
          </button>
        ))}
      </div>
    </div>
  </div>
);

/* ─── Booking Modal ─────────────────────────────────────── */
const BookingModal = ({
  event, open, onClose, onConfirm, loading,
}: {
  event: Event | null; open: boolean; onClose: () => void;
  onConfirm: (seats: number) => void; loading: boolean;
}) => {
  const [seats, setSeats] = useState(1);
  const maxSeats = event ? (event.availableSeats ?? (event.capacity - (event.bookedSeats ?? 0))) : 1;

  useEffect(() => { if (open) setSeats(1); }, [open]);

  const dt = event ? formatDate(event.date) : null;

  return (
    <AnimatePresence>
      {open && event && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal header — gradient */}
            <div className={`relative bg-gradient-to-br ${catGradient(event.category)} p-6 text-white`}>
              <div className="absolute right-4 top-4 text-4xl opacity-20">{catIcon(event.category)}</div>
              <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-white/70 hover:bg-white/20 hover:text-white">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Confirm Booking</p>
              <h3 className="mt-1 text-lg font-extrabold leading-snug">{event.title}</h3>
            </div>

            {/* Details */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: "📅", label: "Date", value: `${dt?.day}, ${dt?.date} ${dt?.year}` },
                  { icon: "🕐", label: "Time", value: dt?.time },
                  { icon: "📍", label: "Location", value: event.location },
                  { icon: "🎟️", label: "Available", value: `${maxSeats} seats` },
                ].map((row) => (
                  <div key={row.label} className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{row.icon} {row.label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-800 truncate">{row.value}</p>
                  </div>
                ))}
              </div>

              {/* Seat selector */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Number of Seats</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSeats((s) => Math.max(1, s - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100"
                  >−</button>
                  <span className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-base font-bold text-slate-900">{seats}</span>
                  <button
                    onClick={() => setSeats((s) => Math.min(maxSeats, s + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100"
                  >+</button>
                </div>
                <p className="text-[11px] text-slate-400 text-center">Max {maxSeats} seats per booking</p>
              </div>

              {/* Price */}
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
                <span className="text-sm font-medium text-emerald-700">Total Price</span>
                <span className="text-lg font-extrabold text-emerald-700">
                  {event.price > 0 ? `₹${(event.price * seats).toLocaleString("en-IN")}` : "FREE"}
                </span>
              </div>

              {/* CTA */}
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button
                  onClick={() => onConfirm(seats)}
                  disabled={loading}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r py-2.5 text-sm font-bold text-white shadow-sm transition ${catGradient(event.category)} disabled:opacity-70 hover:-translate-y-0.5`}
                >
                  {loading && (
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {loading ? "Booking…" : `Confirm ${seats} Seat${seats > 1 ? "s" : ""}`}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* ─── Main Events Page ──────────────────────────────────── */
export default function EventsPage() {
  const { user, isLoggedIn } = useAppSelector((s) => s.auth);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [loading, setLoading]     = useState(true);

  // Filters — category is initialised from ?category= URL param
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
  const [location, setLocation] = useState("");

  // Keep category in sync if URL changes (back/forward navigation)
  useEffect(() => {
    const urlCat = searchParams.get("category") ?? "";
    setCategory(urlCat);
  }, [searchParams]);

  // Mirror category changes back into the URL so the page is shareable
  const handleCategoryChange = (val: string) => {
    setCategory(val);
    if (val) setSearchParams({ category: val }, { replace: true });
    else      setSearchParams({},               { replace: true });
  };

  // Booking modal
  const [selectedEvent,  setSelectedEvent]  = useState<Event | null>(null);
  const [modalOpen,      setModalOpen]      = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  /* ── fetch ── */
  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/events");
      setAllEvents(res.data.data || []);
    } catch { toast.error("Failed to load events"); }
    finally { setLoading(false); }
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await apiClient.get("/bookings/me");
      setBookings(res.data.data || []);
    } catch { /* silent */ }
  }, [user?.id]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);
  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  /* ── derived data ── */
  const locations = useMemo(() => [...new Set(allEvents.map((e) => e.location))], [allEvents]);

  const filtered = useMemo(() => {
    return allEvents.filter((ev) => {
      const matchSearch   = ev.title.toLowerCase().includes(search.toLowerCase()) ||
                            ev.location.toLowerCase().includes(search.toLowerCase());
      const matchCategory = !category || ev.category === category;
      const matchLocation = !location || ev.location === location;
      return matchSearch && matchCategory && matchLocation;
    });
  }, [allEvents, search, category, location]);

  const isBooked = (eventId: string) => bookings.some((b) => b.eventId === eventId && b.status !== "CANCELLED" && b.status !== "REJECTED");

  /* ── booking ── */
  const handleBook = (event: Event) => {
    if (!isLoggedIn) {
      // Redirect to login; after login user lands on the confirm-booking page
      navigate(`/login?redirect=/confirm-booking/${event.id}`);
      return;
    }
    // Logged in → go straight to confirm-booking flow (no popup)
    navigate(`/confirm-booking/${event.id}`);
  };

  const confirmBooking = async (seats: number) => {
    if (!selectedEvent) return;
    try {
      setBookingLoading(true);
      await apiClient.post("/bookings/", { eventId: selectedEvent.id, seats });
      toast.success("🎉 Booking confirmed!");
      setModalOpen(false);
      await Promise.all([fetchEvents(), fetchBookings()]);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Booking failed ❌");
    } finally {
      setBookingLoading(false);
    }
  };

  /* ── counts ── */
  const upcoming = filtered.filter((e) => new Date(e.date) >= new Date()).length;
  const past     = filtered.filter((e) => new Date(e.date) < new Date()).length;

  return (
    <div className="min-h-screen bg-[#F0F2F7]">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* ── Page header ── */}
      <div className="border-b border-slate-200 bg-white px-4 py-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Browse Events</h1>
              <p className="mt-1 text-sm text-slate-500">
                Discover and book from {allEvents.length} events
                {upcoming > 0 && <> · <span className="font-semibold text-emerald-600">{upcoming} upcoming</span></>}
                {past > 0 && <> · <span className="text-slate-400">{past} past</span></>}
              </p>
            </div>
            {/* Active filter chips */}
            {(search || category || location) && (
              <button
                onClick={() => { setSearch(""); handleCategoryChange(""); setLocation(""); }}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
              >
                Clear filters ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <FilterBar
        search={search} setSearch={setSearch}
        category={category} setCategory={handleCategoryChange}
        location={location} setLocation={setLocation}
        locations={locations}
        resultCount={filtered.length}
        totalCount={allEvents.length}
      />

      {/* ── Content ── */}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Events grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ev, i) => (
              <EventCard
                key={ev.id}
                event={ev}
                isBooked={isBooked(ev.id)}
                onBook={handleBook}
                index={i}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-4xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-slate-800">No events found</h3>
            <p className="mt-2 max-w-xs text-sm text-slate-500">
              {search || category || location
                ? "Try adjusting your search or filters to find events."
                : "No events are available right now. Check back soon!"}
            </p>
            {(search || category || location) && (
              <button
                onClick={() => { setSearch(""); handleCategoryChange(""); setLocation(""); }}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Clear all filters
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        event={selectedEvent}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmBooking}
        loading={bookingLoading}
      />
    </div>
  );
}
