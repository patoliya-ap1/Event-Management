import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector } from "../hooks";
import { motion } from "framer-motion";

const CAT_GRADIENTS: Record<string, string> = {
  tech: "from-blue-600 via-indigo-600 to-violet-700",
  music: "from-pink-500 via-rose-500 to-red-600",
  sports: "from-emerald-500 via-teal-500 to-cyan-600",
  art: "from-amber-500 via-orange-500 to-red-500",
  "food & drink": "from-yellow-500 via-amber-500 to-orange-500",
  business: "from-slate-600 via-slate-700 to-slate-800",
  education: "from-cyan-500 via-sky-500 to-blue-600",
  theater: "from-purple-600 via-violet-600 to-indigo-700",
  other: "from-indigo-500 via-purple-500 to-pink-500",
};
const catGradient = (c: string) => CAT_GRADIENTS[c?.toLowerCase()] ?? "from-indigo-500 via-purple-500 to-pink-500";

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatTime = (d: string) =>
  new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

export default function ConfirmBooking() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate    = useNavigate();
  const { user, isLoggedIn } = useAppSelector(s => s.auth);

  const [event,   setEvent]   = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [seats,   setSeats]   = useState(1);

  // Guard: must be logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/confirm-booking/${eventId}`, { replace: true });
    }
  }, [isLoggedIn, eventId, navigate]);

  const fetchEvent = useCallback(async () => {
    if (!eventId) return;
    try {
      setLoading(true);
      const res  = await apiClient.get("/events");
      const all  = res.data.data ?? [];
      const found = all.find((e: any) => e.id === eventId);
      if (!found) { navigate("/events"); return; }
      setEvent(found);
    } catch { navigate("/events"); }
    finally { setLoading(false); }
  }, [eventId, navigate]);

  useEffect(() => { fetchEvent(); }, [fetchEvent]);

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-[#F0F2F7]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
    </div>
  );

  if (!event) return null;

  const available = event.availableSeats ?? (event.capacity - (event.bookedSeats ?? 0));
  const gradient  = catGradient(event.category);

  return (
    <div className="min-h-screen bg-[#F0F2F7] pb-16 pt-24">
      <div className="mx-auto max-w-2xl px-4">

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <button onClick={() => navigate("/events")} className="hover:text-indigo-600">Events</button>
          <span>/</span>
          <button onClick={() => navigate(`/events/${eventId}`)} className="hover:text-indigo-600 truncate max-w-[120px]">{event.title}</button>
          <span>/</span>
          <span className="font-semibold text-slate-700">Confirm</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Event banner */}
          <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-7 text-white shadow-xl`}>
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
            <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Booking Review</p>
            <h1 className="mt-1 text-2xl font-extrabold leading-snug">{event.title}</h1>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-white/85">
              <span>📅 {formatDate(event.date)}</span>
              <span>🕐 {formatTime(event.date)}</span>
              <span>📍 {event.location}</span>
            </div>
          </div>

          {/* Details card */}
          <div className="mt-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-5">
            {/* Attendee info */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Your Details</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Full Name", user?.name ?? "—"],
                  ["Email",     user?.email ?? "—"],
                  ["Role",      user?.role ?? "USER"],
                  ["Seats Available", `${available} remaining`],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{l}</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-800">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Seat selector */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Number of Seats</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setSeats(s => Math.max(1, s - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-600 hover:bg-slate-100 transition">−</button>
                <div className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-lg font-bold text-slate-900">{seats}</div>
                <button onClick={() => setSeats(s => Math.min(available, s + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-600 hover:bg-slate-100 transition">+</button>
              </div>
              <p className="mt-1.5 text-center text-xs text-slate-400">Max {available} seats</p>
            </div>

            {/* Summary */}
            <div className="rounded-xl bg-indigo-50 px-5 py-4 ring-1 ring-indigo-100">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-500">Booking Summary</p>
              <div className="space-y-1.5">
                {[
                  ["Event",    event.title],
                  ["Seats",    `${seats} × ${event.price > 0 ? "₹" + event.price.toLocaleString("en-IN") : "Free"}`],
                  ["Total",    ((event.price ?? 0) * seats) > 0 ? `₹${((event.price ?? 0) * seats).toLocaleString("en-IN")}` : "Free"],
                ].map(([l, v]) => (
                  <div key={l} className="flex justify-between text-sm">
                    <span className="text-slate-500">{l}</span>
                    <span className="font-bold text-slate-800">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={() => navigate(`/payment/${eventId}?seats=${seats}`)}
              className={`w-full rounded-xl bg-gradient-to-r ${gradient} py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              Proceed to Payment →
            </button>
            <button onClick={() => navigate(`/events/${eventId}`)}
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
              ← Back to Event
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
