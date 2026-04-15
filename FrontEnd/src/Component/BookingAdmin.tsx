import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_OPTIONS = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"] as const;
type Status = (typeof STATUS_OPTIONS)[number];

const STATUS_STYLE: Record<Status, string> = {
  APPROVED:  "bg-emerald-100 text-emerald-700 ring-emerald-200",
  PENDING:   "bg-amber-100 text-amber-700 ring-amber-200",
  REJECTED:  "bg-rose-100 text-rose-700 ring-rose-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const SkeletonRow = () => (
  <tr className="animate-pulse border-b border-slate-100">
    {[...Array(6)].map((_, i) => (
      <td key={i} className="px-5 py-4"><div className="h-4 rounded bg-slate-100" /></td>
    ))}
  </tr>
);

const BookingAdmin = () => {
  const [bookings,     setBookings]     = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState<Status | "ALL">("ALL");

  const [statusLoading, setStatusLoading] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Detail modal
  const [viewBooking, setViewBooking] = useState<any>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/bookings");
      setBookings(res.data.data || []);
    } catch { toast.error("Failed to load bookings"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      setStatusLoading(id);
      await apiClient.patch(`/bookings/${id}/status`, { status });
      toast.success("Status updated ✅");
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
    } catch { toast.error("Status update failed"); }
    finally { setStatusLoading(null); }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleteLoading(true);
      await apiClient.delete(`/bookings/${deleteTarget.id}`);
      toast.success("Booking deleted");
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch { toast.error("Delete failed"); }
    finally { setDeleteLoading(false); }
  };

  // ── Filtered list ────────────────────────────────────
  const filtered = bookings.filter((b) => {
    const matchSearch = `${b.user?.name} ${b.user?.email} ${b.event?.title}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "ALL" || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = bookings.filter((b) => b.status === s).length;
    return acc;
  }, {} as Record<Status, number>);

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Bookings</h2>
          <p className="text-sm text-slate-500 mt-0.5">{bookings.length} total · {counts.PENDING} pending approval</p>
        </div>
        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user or event…"
            className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-56"
          />
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...STATUS_OPTIONS] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filterStatus === s
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
            }`}
          >
            {s === "ALL" ? `All (${bookings.length})` : `${s} (${counts[s] ?? 0})`}
          </button>
        ))}
      </div>

      {/* ── Bookings List Wrapper ── */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
        
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Attendee", "Event", "Location", "Date", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <span className="text-4xl">📭</span>
                      <p className="text-sm font-medium">No bookings found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="border-b border-slate-100 transition hover:bg-slate-50">
                    {/* Attendee */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {b.user?.name?.charAt(0).toUpperCase() ?? "?"}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{b.user?.name}</p>
                          <p className="text-xs text-slate-400">{b.user?.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800 min-w-[200px]">{b.event?.title}</p>
                      <p className="text-xs text-slate-400">Seats: {b.seats ?? 1}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600 min-w-[150px]">{b.event?.location}</td>
                    <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                      {new Date(b.event?.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <div className="relative inline-flex items-center gap-2">
                        {statusLoading === b.id && (
                          <svg className="h-3.5 w-3.5 animate-spin text-indigo-500 absolute -left-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                          </svg>
                        )}
                        <select
                          value={b.status}
                          disabled={statusLoading === b.id}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className={`rounded-lg border-0 px-2.5 py-1 text-xs font-semibold ring-1 outline-none cursor-pointer disabled:opacity-60 ${STATUS_STYLE[b.status as Status] ?? "bg-slate-100 text-slate-600"}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewBooking(b)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setDeleteTarget(b)}
                          className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="block lg:hidden divide-y divide-slate-100">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="p-4 space-y-3 animate-pulse">
                <div className="h-4 w-1/2 bg-slate-200 rounded"></div>
                <div className="h-3 w-1/3 bg-slate-100 rounded"></div>
                <div className="flex justify-between pt-2">
                  <div className="h-6 w-24 bg-slate-200 rounded"></div>
                  <div className="h-8 w-20 bg-slate-200 rounded"></div>
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <span className="text-4xl">📭</span>
              <p className="mt-2 text-sm font-medium">No bookings found</p>
            </div>
          ) : (
            filtered.map((b) => (
              <div key={b.id} className="p-5 flex flex-col gap-4 hover:bg-slate-50 transition">
                {/* Header Row: User Info & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                      {b.user?.name?.charAt(0).toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{b.user?.name}</p>
                      <p className="text-[11px] text-slate-500">{b.user?.email}</p>
                    </div>
                  </div>
                  
                  {/* Status Dropdown */}
                  <div className="relative">
                    {statusLoading === b.id && (
                      <svg className="h-3.5 w-3.5 animate-spin text-indigo-500 absolute -left-5 top-1.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    )}
                    <select
                      value={b.status}
                      disabled={statusLoading === b.id}
                      onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      className={`rounded-lg border-0 px-2.5 py-1 text-xs font-bold ring-1 outline-none cursor-pointer disabled:opacity-60 ${STATUS_STYLE[b.status as Status] ?? "bg-slate-100 text-slate-600"}`}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Event Highlights block */}
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  <p className="font-semibold text-slate-800 line-clamp-1">{b.event?.title}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">📍 {b.event?.location}</span>
                    <span className="flex items-center gap-1">📅 {new Date(b.event?.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </p>
                </div>

                {/* Bottom Row: Actions & Seats */}
                <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                    🎟️ {b.seats ?? 1} Seat{b.seats > 1 ? "s" : ""}
                  </span>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewBooking(b)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      View
                    </button>
                    <button
                      onClick={() => setDeleteTarget(b)}
                      className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {/* View/Detail Modal */}
        {viewBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setViewBooking(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Booking Details</h3>
                <button onClick={() => setViewBooking(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Attendee */}
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-base font-bold text-indigo-700">
                    {viewBooking.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{viewBooking.user?.name}</p>
                    <p className="text-xs text-slate-500">{viewBooking.user?.email}</p>
                  </div>
                </div>

                {/* Event info */}
                <div className="space-y-2.5 text-sm">
                  {[
                    ["🎭 Event",    viewBooking.event?.title],
                    ["📍 Location", viewBooking.event?.location],
                    ["📅 Date",     new Date(viewBooking.event?.date).toLocaleString("en-IN")],
                    ["🎟️ Seats",    viewBooking.seats ?? 1],
                    ["📌 Status",   viewBooking.status],
                  ].map(([label, value]) => (
                    <div key={label as string} className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 shrink-0">{label}</span>
                      <span className="font-medium text-slate-800 text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setViewBooking(null)}
                className="mt-6 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}

        {/* Delete Confirm */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                <svg className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-900">Delete Booking?</h3>
              <p className="text-sm text-slate-500 mb-6">
                Remove booking for <strong className="text-slate-700">{deleteTarget.event?.title}</strong> by <strong className="text-slate-700">{deleteTarget.user?.name}</strong>? This is permanent.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deleteLoading}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white disabled:opacity-70 hover:bg-rose-700"
                >
                  {deleteLoading ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingAdmin;
