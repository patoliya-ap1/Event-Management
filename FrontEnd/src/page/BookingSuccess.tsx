import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

export default function BookingSuccess() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const booking   = location.state as any;

  useEffect(() => {
    // If no booking data in router state, redirect to events
    if (!booking) {
      navigate("/events", { replace: true });
      return;
    }
    // Fire toast after component paints (300ms ensures it's visible)
    const timer = setTimeout(() => {
      toast.success("🎉 Payment successful! Your booking is pending approval.", {
        autoClose: 5000,
        position: "top-center",
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [booking, navigate]);

  if (!booking) return null;


  const methodLabel: Record<string, string> = {
    upi: "UPI", card: "Debit/Credit Card", netbanking: "Net Banking", wallet: "Wallet",
  };
  const paidAt = new Date(booking.paidAt);
  const shortId = (booking.bookingId ?? "").toString().slice(-8).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F0F2F7] flex items-center justify-center px-4 py-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        {/* Success icon */}
        <div className="mb-6 flex justify-center">
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 14 }}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-2xl shadow-emerald-300/50"
          >
            <svg className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="rounded-2xl bg-white shadow-xl ring-1 ring-slate-100 overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-5 text-center text-white">
            <h1 className="text-2xl font-extrabold">Booking Confirmed! 🎉</h1>
            <p className="mt-1 text-sm text-emerald-100">Your ticket is ready. See you there!</p>
          </div>

          {/* Booking ID */}
          <div className="border-b border-dashed border-slate-200 px-6 py-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Booking ID</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tracking-widest text-slate-900">
              #{shortId}
            </p>
          </div>

          {/* Details */}
          <div className="px-6 py-5 space-y-3">
            {[
              ["🎟️ Event",    booking.eventTitle],
              ["📅 Date",     new Date(booking.eventDate).toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })],
              ["🕐 Time",     new Date(booking.eventDate).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })],
              ["📍 Location", booking.eventLocation],
              ["👤 Name",     booking.userName],
              ["✉️ Email",    booking.userEmail],
              ["🪑 Seats",    `${booking.seats} seat${booking.seats > 1 ? "s" : ""}`],
              ["💳 Payment",  methodLabel[booking.payMethod] ?? booking.payMethod],
              ["💰 Amount",   booking.totalPaid > 0 ? `₹${booking.totalPaid.toLocaleString("en-IN")}` : "₹ 0.00 (Free)"],
              ["🕒 Paid at",  paidAt.toLocaleString("en-IN")],
            ].map(([l, v]) => (
              <div key={l} className="flex items-start justify-between gap-3 text-sm">
                <span className="shrink-0 text-slate-500">{l}</span>
                <span className="text-right font-semibold text-slate-800 break-words max-w-[60%]">{v}</span>
              </div>
            ))}
          </div>

          {/* Status badge */}
          <div className="mx-6 mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-center ring-1 ring-emerald-100">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Payment Successful · Booking Pending Approval
            </span>
          </div>

          {/* Divider ticket effect */}
          <div className="relative mx-6 my-1 flex items-center">
            <div className="absolute -left-6 h-6 w-6 rounded-full bg-[#F0F2F7]" />
            <div className="flex-1 border-t border-dashed border-slate-200" />
            <div className="absolute -right-6 h-6 w-6 rounded-full bg-[#F0F2F7]" />
          </div>

          {/* Actions */}
          <div className="px-6 py-5 space-y-3">
            <button onClick={() => navigate("/user-dashboard?tab=bookings")}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
              View My Bookings
            </button>
            <button onClick={() => navigate("/events")}
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              Browse More Events
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
