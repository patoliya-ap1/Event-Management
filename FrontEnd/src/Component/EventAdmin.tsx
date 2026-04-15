import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

// ── Types ────────────────────────────────────────────────
type EventForm = { title: string; location: string; category: string; date: string; capacity: string };
const EMPTY_FORM: EventForm = { title: "", location: "", category: "", date: "", capacity: "" };

const CATEGORIES = ["Music", "Tech", "Sports", "Art", "Food & Drink", "Business", "Education", "Theater", "Other"];

// ── Computed Event Status ────────────────────────────────
type EventStatus = "Upcoming" | "Past" | "Sold Out";

const getEventStatus = (ev: any): EventStatus => {
  const now = new Date();
  const bookedSeats = ev.bookedSeats ?? ev._count?.bookings ?? 0;
  if (bookedSeats >= ev.capacity) return "Sold Out";
  if (new Date(ev.date) < now)    return "Past";
  return "Upcoming";
};

const STATUS_STYLE: Record<EventStatus, string> = {
  "Upcoming":  "bg-emerald-100 text-emerald-700",
  "Past":      "bg-slate-100 text-slate-500",
  "Sold Out":  "bg-rose-100 text-rose-700",
};

// ── Field Validation ─────────────────────────────────────
const validate = (form: EventForm, isCreate: boolean): Partial<EventForm> => {
  const e: Partial<EventForm> = {};
  if (!form.title.trim())                           e.title    = "Title is required";
  if (!form.location.trim())                        e.location = "Location is required";
  if (!form.category.trim())                        e.category = "Category is required";
  if (!form.date)                                   e.date     = "Date is required";
  else if (isCreate && new Date(form.date) <= new Date())       e.date     = "Date must be in the future";
  if (!form.capacity || Number(form.capacity) <= 0) e.capacity = "Capacity must be > 0";
  return e;
};

// ── Reusable Field ───────────────────────────────────────
const Field = ({
  label, id, type = "text", value, onChange, error, children,
}: {
  label: string; id: string; type?: string; value?: string;
  onChange?: (v: string) => void; error?: string; children?: React.ReactNode;
}) => (
  <div className="space-y-1">
    <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </label>
    {children ?? (
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2 ${
          error ? "border-rose-400 focus:border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
        }`}
      />
    )}
    {error && <p className="flex items-center gap-1 text-xs text-rose-500">
      <svg className="h-3 w-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      {error}
    </p>}
  </div>
);

// ── Skeleton Row ─────────────────────────────────────────
const SkeletonRow = () => (
  <tr className="animate-pulse border-b border-slate-100">
    {[...Array(7)].map((_, i) => (
      <td key={i} className="px-5 py-4"><div className="h-4 rounded bg-slate-100" /></td>
    ))}
  </tr>
);

// ── EventAdmin ───────────────────────────────────────────
const EventAdmin = () => {
  const navigate   = useNavigate();
  const [events,   setEvents]   = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");

  // Modal state
  const [modal,    setModal]    = useState<"create" | "edit" | "delete" | "attendees" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [form,     setForm]     = useState<EventForm>(EMPTY_FORM);
  const [errors,   setErrors]   = useState<Partial<EventForm>>({});
  const [saving,   setSaving]   = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const set = (k: keyof EventForm, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  // ── API ───────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      setLoading(true);
      const [evRes, bkRes] = await Promise.all([
        apiClient.get("/events"),
        apiClient.get("/bookings"),
      ]);
      setEvents(evRes.data.data || []);
      setBookings(bkRes.data.data || []);
    } catch { toast.error("Failed to load data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  // Build eventId → bookings[] map (no extra API calls)
  const bookingsByEvent = bookings.reduce<Record<string, any[]>>((acc, b) => {
    const eid = b.event?.id ?? b.eventId;
    if (eid) { acc[eid] = acc[eid] || []; acc[eid].push(b); }
    return acc;
  }, {});

  // ── Modal openers ──────────────────────────────────────
  const openCreate    = () => { setForm(EMPTY_FORM); setErrors({}); setImageFile(null); setImagePreview(null); setModal("create"); };
  const openEdit      = (ev: any) => {
    setSelected(ev);
    setForm({ title: ev.title, location: ev.location, category: ev.category, date: ev.date.slice(0, 16), capacity: String(ev.capacity) });
    setErrors({});
    setImageFile(null);
    setImagePreview(ev.imageUrl || null);
    setModal("edit");
  };
  const openDelete    = (ev: any) => { setSelected(ev); setModal("delete"); };
  const openAttendees = (ev: any) => { setSelected(ev); setModal("attendees"); };
  const closeModal    = () => { setModal(null); setSelected(null); setImageFile(null); setImagePreview(null); };

  // ── Save (create / edit) ──────────────────────────────
  const handleSave = async () => {
    const errs = validate(form, modal === "create");
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      setSaving(true);
      let uploadedUrl = selected?.imageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await apiClient.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedUrl = uploadRes.data.data.url;
      }

      const payload: any = { ...form, capacity: Number(form.capacity), date: new Date(form.date).toISOString() };
      if (uploadedUrl) payload.imageUrl = uploadedUrl;

      if (modal === "create") await apiClient.post("/events", payload);
      else                    await apiClient.put(`/events/${selected.id}`, payload);
      
      toast.success(modal === "create" ? "Event created! 🎉" : "Event updated ✅");
      closeModal();
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Save failed");
    } finally { setSaving(false); }
  };

  // ── Delete ────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      setSaving(true);
      await apiClient.delete(`/events/${selected.id}`);
      toast.success("Event deleted");
      closeModal();
      fetchAll();
    } catch { toast.error("Delete failed"); }
    finally { setSaving(false); }
  };

  // ── Filter ────────────────────────────────────────────
  const filtered = events.filter((e) =>
    `${e.title} ${e.location} ${e.category}`.toLowerCase().includes(search.toLowerCase())
  );

  // ── Category badge colour ─────────────────────────────
  const categoryColor: Record<string, string> = {
    music: "bg-purple-100 text-purple-700", tech: "bg-cyan-100 text-cyan-700",
    sports: "bg-emerald-100 text-emerald-700", art: "bg-rose-100 text-rose-700",
    food: "bg-amber-100 text-amber-700", business: "bg-slate-100 text-slate-700",
  };
  const catChip = (c: string) => {
    const key = c?.toLowerCase();
    for (const [k, v] of Object.entries(categoryColor)) if (key?.includes(k)) return v;
    return "bg-indigo-100 text-indigo-700";
  };

  // ── Attendees for selected event ──────────────────────
  const selectedAttendees = selected ? (bookingsByEvent[selected.id] ?? []) : [];

  const bkStatusStyle: Record<string, string> = {
    APPROVED:  "bg-emerald-100 text-emerald-700",
    PENDING:   "bg-amber-100 text-amber-700",
    REJECTED:  "bg-rose-100 text-rose-700",
    CANCELLED: "bg-slate-100 text-slate-500",
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Events</h2>
          <p className="text-sm text-slate-500 mt-0.5">{events.length} total events</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events…"
              className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-48"
            />
          </div>
          {/* New Event button → dedicated page */}
          <button
            onClick={() => navigate("/create-event")}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 hover:-translate-y-0.5 active:scale-95"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Event
          </button>
        </div>
      </div>

      {/* ── Event List Wrapper ── */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
        
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Event", "Category", "Location", "Date & Time", "Status", "Bookings", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <span className="text-4xl">📭</span>
                      <p className="text-sm font-medium">No events found</p>
                      {search && <p className="text-xs">Try clearing your search</p>}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => {
                  const status     = getEventStatus(ev);
                  const evBookings = bookingsByEvent[ev.id] ?? [];
                  const booked     = ev.bookedSeats ?? evBookings.length;
                  const fillPct    = Math.min((booked / ev.capacity) * 100, 100);

                  return (
                    <tr key={ev.id} className="group border-b border-slate-100 transition hover:bg-slate-50/70">
                      {/* Event name */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800 min-w-[200px]">{ev.title}</p>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${catChip(ev.category)}`}>
                          {ev.category}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="px-5 py-4 text-slate-600 min-w-[150px]">{ev.location}</td>

                      {/* Date & Time */}
                      <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                        <p>{new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                        <p className="text-xs text-slate-400">{new Date(ev.date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                      </td>

                      {/* Status badge (computed) */}
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>
                          {status}
                        </span>
                      </td>

                      {/* Bookings count + progress bar */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${
                                fillPct >= 100 ? "bg-rose-500" : fillPct >= 80 ? "bg-amber-500" : "bg-indigo-500"
                              }`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <button
                            onClick={() => openAttendees(ev)}
                            className="text-xs font-medium text-indigo-600 hover:underline underline-offset-2"
                            title="View attendees"
                          >
                            {booked}/{ev.capacity}
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openAttendees(ev)}
                            className="rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                            title="View attendees"
                          >
                            👥 Attendees
                          </button>
                          <button
                            onClick={() => openEdit(ev)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openDelete(ev)}
                            className="rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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
                  <div className="h-4 w-8 bg-slate-200 rounded"></div>
                  <div className="h-8 w-20 bg-slate-200 rounded"></div>
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <span className="text-4xl">📭</span>
              <p className="mt-2 text-sm font-medium">No events found</p>
              {search && <p className="text-xs">Try clearing your search</p>}
            </div>
          ) : (
            filtered.map((ev) => {
              const status     = getEventStatus(ev);
              const evBookings = bookingsByEvent[ev.id] ?? [];
              const booked     = ev.bookedSeats ?? evBookings.length;
              const fillPct    = Math.min((booked / ev.capacity) * 100, 100);

              return (
                <div key={ev.id} className="p-5 flex flex-col gap-4 hover:bg-slate-50 transition">
                  {/* Header Row: Title & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">{ev.title}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-slate-500">
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                        {ev.location}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLE[status]}`}>
                      {status}
                    </span>
                  </div>

                  {/* Middle Row: Category & Date */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${catChip(ev.category)}`}>
                      {ev.category}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      📅 {new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>

                  {/* Bottom Row: Actions & Attendees */}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-4">
                    <button
                      onClick={() => openAttendees(ev)}
                      className="group flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600"
                    >
                      <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${fillPct >= 100 ? "bg-rose-500" : fillPct >= 80 ? "bg-amber-500" : "bg-indigo-500"}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      <span className="font-semibold">{booked}/{ev.capacity}</span> <span className="hidden sm:inline">Booked</span>
                    </button>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(ev)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDelete(ev)}
                        className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>

        {/* ── Create / Edit Modal ── */}
        {(modal === "create" || modal === "edit") && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  {modal === "create" ? "Create New Event" : "Edit Event"}
                </h3>
                <button onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Image Upload Row */}
                <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-3 shadow-sm">
                  {imagePreview ? (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-200 ring-1 ring-slate-200">
                      <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                        className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                      >
                        <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white">
                      <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 space-y-1">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">Event Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="block w-full cursor-pointer text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-100 file:px-3 file:py-1 file:text-[11px] file:font-semibold file:text-indigo-700 hover:file:bg-indigo-200 outline-none"
                    />
                  </div>
                </div>

                <Field id="title"    label="Event Name *" value={form.title}    onChange={(v) => set("title", v)}    error={errors.title} />
                <Field id="location" label="Location *"   value={form.location} onChange={(v) => set("location", v)} error={errors.location} />

                <Field id="category" label="Category *" error={errors.category}>
                  <select
                    id="category"
                    value={form.category}
                    onChange={(e) => set("category", e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                      errors.category ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
                    }`}
                  >
                    <option value="">Select a category…</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Field id="date" label="Date & Time *" type="datetime-local" value={form.date} onChange={(v) => set("date", v)} error={errors.date} />
                    {!errors.date && (
                      <p className="mt-1 text-[11px] text-slate-400">Must be a future date</p>
                    )}
                  </div>
                  <Field id="capacity" label="Capacity *" type="number" value={form.capacity} onChange={(v) => set("capacity", v)} error={errors.capacity} />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button onClick={closeModal} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70 hover:bg-indigo-700"
                >
                  {saving && (
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                  )}
                  {saving ? "Saving…" : modal === "create" ? "Create Event" : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* ── Delete Modal ── */}
        {modal === "delete" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeModal} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                <svg className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-900">Delete Event?</h3>
              <p className="text-sm text-slate-500 mb-1">
                <strong className="text-slate-700">"{selected?.title}"</strong> will be permanently removed.
              </p>
              <p className="text-xs text-rose-500 mb-6">
                ⚠️ This will also delete {bookingsByEvent[selected?.id ?? ""]?.length ?? 0} associated booking(s).
              </p>
              <div className="flex gap-3">
                <button onClick={closeModal} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white disabled:opacity-70 hover:bg-rose-700"
                >
                  {saving ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* ── Attendees Modal ── */}
        {modal === "attendees" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeModal} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Attendees</h3>
                  <p className="mt-0.5 text-sm text-slate-500 line-clamp-1">{selected?.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {selectedAttendees.length} / {selected?.capacity}
                  </span>
                  <button onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Attendee List */}
              <div className="max-h-[420px] overflow-y-auto">
                {selectedAttendees.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-14 text-slate-400">
                    <span className="text-5xl mb-3">👥</span>
                    <p className="text-sm font-medium">No attendees yet</p>
                    <p className="text-xs mt-1">Bookings for this event will appear here</p>
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white border-b border-slate-100">
                      <tr>
                        {["#", "Name", "Email", "Seats", "Status"].map((h) => (
                          <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedAttendees.map((b: any, i: number) => (
                        <tr key={b.id ?? i} className="border-b border-slate-50 hover:bg-slate-50 transition">
                          <td className="px-5 py-3 text-slate-400 text-xs">{i + 1}</td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                {b.user?.name?.charAt(0).toUpperCase() ?? "?"}
                              </div>
                              <span className="font-medium text-slate-800">{b.user?.name ?? "—"}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-slate-500">{b.user?.email ?? "—"}</td>
                          <td className="px-5 py-3 text-slate-600">{b.seats ?? 1}</td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${bkStatusStyle[b.status] ?? "bg-slate-100 text-slate-600"}`}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  {selectedAttendees.filter((b: any) => b.status === "APPROVED").length} confirmed · {selectedAttendees.filter((b: any) => b.status === "PENDING").length} pending
                </p>
                <button onClick={closeModal} className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default EventAdmin;
