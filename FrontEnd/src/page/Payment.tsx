import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../api/axiosInstance";
import { useAppSelector } from "../hooks";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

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

type PayMethod = "upi" | "card" | "netbanking" | "wallet";

const METHODS: { id: PayMethod; label: string; icon: string; hint: string }[] = [
  { id: "upi",         label: "UPI",           icon: "📲", hint: "Google Pay, PhonePe, Paytm, BHIM" },
  { id: "card",        label: "Debit / Credit Card", icon: "💳", hint: "Visa, Mastercard, RuPay" },
  { id: "netbanking",  label: "Net Banking",   icon: "🏦", hint: "All major Indian banks" },
  { id: "wallet",      label: "Wallet",        icon: "👛", hint: "Paytm, Amazon Pay, Mobikwik" },
];

/* ── Loading overlay ── */
const ProcessingOverlay = () => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-10 shadow-2xl ring-1 ring-slate-100">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">💳</div>
      </div>
      <p className="text-lg font-bold text-slate-800">Processing Payment…</p>
      <p className="text-sm text-slate-500">Please do not close this window</p>
      <div className="flex gap-1">
        {[0,1,2].map(i => (
          <div key={i} className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
        ))}
      </div>
    </div>
  </div>
);

export default function Payment() {
  const { eventId }      = useParams<{ eventId: string }>();
  const [searchParams]   = useSearchParams();
  const seats            = Number(searchParams.get("seats") ?? "1");
  const navigate         = useNavigate();
  const { user, isLoggedIn } = useAppSelector(s => s.auth);

  const [event,      setEvent]      = useState<any>(null);
  const [loading,    setLoading]    = useState(true);
  const [method,     setMethod]     = useState<PayMethod>("upi");
  const [upiId,      setUpiId]      = useState("");
  const [cardNum,    setCardNum]    = useState("");
  const [cardName,   setCardName]   = useState("");
  const [cardExp,    setCardExp]    = useState("");
  const [cardCvv,    setCardCvv]    = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) navigate(`/login?redirect=/payment/${eventId}?seats=${seats}`, { replace: true });
  }, [isLoggedIn, eventId, seats, navigate]);

  const fetchEvent = useCallback(async () => {
    if (!eventId) return;
    try {
      const res   = await apiClient.get("/events");
      const found = (res.data.data ?? []).find((e: any) => e.id === eventId);
      if (!found) { navigate("/events"); return; }
      setEvent(found);
    } catch { navigate("/events"); }
    finally { setLoading(false); }
  }, [eventId, navigate]);

  useEffect(() => { fetchEvent(); }, [fetchEvent]);

  const handlePay = async () => {
    // Basic validation
    if (method === "upi" && !upiId.includes("@")) {
      toast.error("Enter a valid UPI ID (e.g. name@upi)"); return;
    }
    if (method === "card" && (cardNum.replace(/\s/g,"").length < 16 || !cardName || !cardExp || cardCvv.length < 3)) {
      toast.error("Please fill in all card details"); return;
    }

    try {
      setProcessing(true);
      // Simulate network delay for realism
      await new Promise(r => setTimeout(r, 2200));

      // API call — create booking
      const res = await apiClient.post("/bookings/", { eventId, seats });
      const bookingId = res.data.data?.id ?? res.data.data?.bookingId ?? "BK-" + Date.now();

      // Pass booking data via React Router state (avoids StrictMode sessionStorage issues)
      navigate("/booking-success", {
        replace: true,
        state: {
          bookingId,
          eventTitle:    event.title,
          eventDate:     event.date,
          eventLocation: event.location,
          seats,
          payMethod:     method,
          paidAt:        new Date().toISOString(),
          userName:      user?.name,
          userEmail:     user?.email,
          totalPaid:     (event.price ?? 0) * seats,
        },
      });
    } catch (err: any) {
      setProcessing(false);
      toast.error(err?.response?.data?.message || "Payment failed. Please try again.");
    }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-[#F0F2F7]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
    </div>
  );

  const gradient = catGradient(event?.category ?? "");

  return (
    <div className="min-h-screen bg-[#F0F2F7] pb-16 pt-24">
      {processing && <ProcessingOverlay />}

      <div className="mx-auto max-w-2xl px-4">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <button onClick={() => navigate("/events")} className="hover:text-indigo-600">Events</button>
          <span>/</span>
          <button onClick={() => navigate(`/confirm-booking/${eventId}`)} className="hover:text-indigo-600">Confirm</button>
          <span>/</span>
          <span className="font-semibold text-slate-700">Payment</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

          {/* Order summary */}
          <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Order Summary</p>
            <h2 className="mt-1 text-xl font-extrabold">{event?.title}</h2>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-white/80">{seats} seat{seats > 1 ? "s" : ""} × {event?.price > 0 ? "₹" + event.price.toLocaleString("en-IN") : "Free"}</span>
              <span className="text-2xl font-extrabold">{((event?.price ?? 0) * seats) > 0 ? `₹${((event?.price ?? 0) * seats).toLocaleString("en-IN")}` : "Free"}</span>
            </div>
            <div className="mt-3 rounded-xl bg-white/15 px-4 py-2 text-xs text-white/80">
              📍 {event?.location} &nbsp;·&nbsp; 📅 {new Date(event?.date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
            </div>
          </div>

          {/* Payment methods */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <p className="mb-4 text-sm font-bold text-slate-800">Choose Payment Method</p>
            <div className="grid grid-cols-2 gap-2.5">
              {METHODS.map(m => (
                <button key={m.id} onClick={() => setMethod(m.id)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                    method === m.id
                      ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200"
                      : "border-slate-200 hover:border-indigo-200 hover:bg-slate-50"
                  }`}>
                  <span className="text-xl">{m.icon}</span>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-800">{m.label}</p>
                    <p className="text-[10px] text-slate-400 leading-tight">{m.hint}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* UPI input */}
            <AnimatePresence mode="wait">
              {method === "upi" && (
                <motion.div key="upi" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">UPI ID</label>
                  <input value={upiId} onChange={e => setUpiId(e.target.value)}
                    placeholder="yourname@upi"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                  {/* Quick select */}
                  <div className="mt-2 flex gap-2">
                    {["@okicici","@oksbi","@paytm","@ybl"].map(s => (
                      <button key={s} onClick={() => setUpiId(prev => prev.split("@")[0] + s)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50">
                        {s}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {method === "card" && (
                <motion.div key="card" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Card Number</label>
                    <input value={cardNum}
                      onChange={e => setCardNum(e.target.value.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim())}
                      placeholder="1234 5678 9012 3456" maxLength={19}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Name on Card</label>
                    <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="John Doe"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Expiry</label>
                      <input value={cardExp}
                        onChange={e => {
                          let v = e.target.value.replace(/\D/g,"").slice(0,4);
                          if (v.length > 2) v = v.slice(0,2) + "/" + v.slice(2);
                          setCardExp(v);
                        }}
                        placeholder="MM/YY" maxLength={5}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">CVV</label>
                      <input value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/g,"").slice(0,3))}
                        placeholder="•••" maxLength={3} type="password"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                    </div>
                  </div>
                </motion.div>
              )}

              {method === "netbanking" && (
                <motion.div key="net" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Select Bank</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["SBI","HDFC","ICICI","Axis","Kotak","PNB"].map(b => (
                      <button key={b} className="rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition">
                        {b}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {method === "wallet" && (
                <motion.div key="wallet" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Select Wallet</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[["Paytm","💙"],["Amazon Pay","🛒"],["Mobikwik","🟣"],["FreeCharge","🔴"]].map(([w,e]) => (
                      <button key={w} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition">
                        <span>{e}</span>{w}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Security badge + Pay button */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700 ring-1 ring-emerald-100">
              <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              <span><strong>256-bit SSL secured</strong> — Your payment info is fully encrypted and safe.</span>
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              className={`w-full rounded-xl bg-gradient-to-r ${gradient} py-4 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-70`}
            >
              {processing ? "Processing…" : (((event?.price ?? 0) * seats) > 0 ? `Pay ₹${((event?.price ?? 0) * seats).toLocaleString("en-IN")} & Confirm Booking` : "Confirm Free Booking")}
            </button>
            <button onClick={() => navigate(`/confirm-booking/${eventId}`)}
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
              ← Back
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
