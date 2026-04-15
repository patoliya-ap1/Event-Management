import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../../api/axiosInstance";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

const CATEGORIES = ["Music", "Tech", "Sports", "Art", "Food & Drink", "Business", "Education", "Theater", "Other"];

const CATEGORY_GRADIENTS: Record<string, string> = {
  music: "from-pink-500 to-rose-600", tech: "from-blue-600 to-violet-700",
  sports: "from-emerald-500 to-cyan-600", art: "from-amber-500 to-orange-500",
  "food & drink": "from-yellow-500 to-amber-500", business: "from-slate-600 to-slate-800",
  education: "from-cyan-500 to-blue-600", theater: "from-purple-600 to-indigo-700",
  other: "from-indigo-500 to-purple-500",
};

type FormData = {
  title: string; location: string; category: string;
  date: string; capacity: string; imageUrl: string;
};
const EMPTY: FormData = { title: "", location: "", category: "", date: "", capacity: "", imageUrl: "" };

const validate = (f: FormData): Partial<FormData> => {
  const e: Partial<FormData> = {};
  if (!f.title.trim())                          e.title    = "Title is required";
  if (!f.location.trim())                       e.location = "Location is required";
  if (!f.category.trim())                       e.category = "Category is required";
  if (!f.date)                                  e.date     = "Date is required";
  else if (new Date(f.date) <= new Date())      e.date     = "Date must be in the future";
  if (!f.capacity || Number(f.capacity) <= 0)  e.capacity = "Capacity must be > 0";
  return e;
};

const Field = ({ label, id, error, children }: {
  label: string; id: string; error?: string; children: React.ReactNode;
}) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
    {children}
    {error && (
      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
        <svg className="h-3 w-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/>
        </svg>
        {error}
      </p>
    )}
  </div>
);

export default function CreateEvent() {
  const navigate    = useNavigate();
  const fileRef     = useRef<HTMLInputElement>(null);

  const [form,        setForm]        = useState<FormData>(EMPTY);
  const [errors,      setErrors]      = useState<Partial<FormData>>({});
  const [saving,      setSaving]      = useState(false);
  const [uploading,   setUploading]   = useState(false);
  const [preview,     setPreview]     = useState<string | null>(null);
  const [uploadPct,   setUploadPct]   = useState(0);

  const set = (k: keyof FormData, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  /* ── Image upload to Cloudinary via backend ─────────── */
  const handleFileChange = async (file: File) => {
    if (!file) return;

    // Local preview immediately
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      setUploading(true);
      setUploadPct(0);
      const fd = new FormData();
      fd.append("image", file);

      // Simulate progress while uploading
      const interval = setInterval(() => setUploadPct(p => Math.min(p + 10, 90)), 150);
      const res = await apiClient.post("/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      clearInterval(interval);
      setUploadPct(100);

      const url: string = res.data.data?.url;
      set("imageUrl", url);
      toast.success("Image uploaded ✅");
    } catch {
      toast.error("Image upload failed");
      setPreview(null);
    } finally {
      setUploading(false);
      setTimeout(() => setUploadPct(0), 800);
    }
  };

  /* ── Submit ──────────────────────────────────────────── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      setSaving(true);
      await apiClient.post("/events", {
        title:    form.title,
        location: form.location,
        category: form.category,
        date:     new Date(form.date).toISOString(),
        capacity: Number(form.capacity),
        imageUrl: form.imageUrl || undefined,
      });
      toast.success("Event created! 🎉");
      navigate("/admin-event");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create event");
    } finally {
      setSaving(false);
    }
  };

  const gradient = CATEGORY_GRADIENTS[form.category?.toLowerCase()] ?? "from-indigo-500 to-purple-600";

  return (
    <div className="min-h-screen bg-[#F0F2F7] pb-16 pt-6">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">

        {/* Breadcrumb */}
        <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
          <button onClick={() => navigate("/dashboard")} className="hover:text-indigo-600">Dashboard</button>
          <span>/</span>
          <button onClick={() => navigate("/admin-event")} className="hover:text-indigo-600">Events</button>
          <span>/</span>
          <span className="font-semibold text-slate-800">New Event</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">

          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Create New Event</h1>
              <p className="text-sm text-slate-500 mt-0.5">Fill in the details to publish a new event</p>
            </div>
            <button onClick={() => navigate("/admin-event")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300">
              ← Back
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* ── Image Upload Card ── */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
              {/* Preview banner */}
              <div
                className={`relative flex items-center justify-center bg-gradient-to-br ${gradient} transition-all duration-500`}
                style={{ minHeight: preview ? 220 : 140 }}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="Event banner" className="h-full w-full object-cover" style={{ maxHeight: 220 }} />
                    <div className="absolute inset-0 bg-black/20" />
                    <button type="button" onClick={() => { setPreview(null); set("imageUrl", ""); }}
                      className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70">
                      ✕
                    </button>
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {form.imageUrl ? "✓ Uploaded to Cloudinary" : "Uploading…"}
                    </span>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/80 py-4">
                    <svg className="h-10 w-10 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 8.25V18a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 18V8.25m-18 0V6a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 6v2.25" />
                    </svg>
                    <p className="text-sm font-semibold">Event Banner Preview</p>
                    <p className="text-xs opacity-60">Upload an image below</p>
                  </div>
                )}

                {/* Upload progress bar */}
                {uploading && (
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/20">
                    <div className="h-full bg-white/80 transition-all" style={{ width: `${uploadPct}%` }} />
                  </div>
                )}
              </div>

              {/* Upload controls */}
              <div className="p-5">
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={e => { if (e.target.files?.[0]) handleFileChange(e.target.files[0]); }} />

                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                    className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60">
                    {uploading ? (
                      <><svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Uploading…</>
                    ) : (
                      <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg> Choose Image</>
                    )}
                  </button>
                  <div>
                    <p className="text-xs font-medium text-slate-600">PNG, JPG, WebP · Max 5 MB</p>
                    <p className="text-xs text-slate-400">Uploaded securely to Cloudinary CDN</p>
                  </div>

                  {/* Drag & drop hint */}
                  <label
                    htmlFor="drop-zone"
                    className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs text-slate-400 transition hover:border-indigo-300 hover:text-indigo-500"
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileChange(file);
                    }}
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.338-2.32 5.75 5.75 0 011.344 11.095H6.75z" />
                    </svg>
                    Drop here
                  </label>
                </div>
              </div>
            </div>

            {/* ── Event Details Card ── */}
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-5">
              <h2 className="text-base font-bold text-slate-900">Event Details</h2>

              <Field id="title" label="Event Name *" error={errors.title}>
                <input id="title" value={form.title} onChange={e => set("title", e.target.value)}
                  placeholder="e.g. Global Tech Summit 2025"
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${errors.title ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"}`} />
              </Field>

              <Field id="location" label="Location *" error={errors.location}>
                <input id="location" value={form.location} onChange={e => set("location", e.target.value)}
                  placeholder="e.g. Mumbai Convention Centre"
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${errors.location ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"}`} />
              </Field>

              <Field id="category" label="Category *" error={errors.category}>
                <select id="category" value={form.category} onChange={e => set("category", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${errors.category ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"}`}>
                  <option value="">Select a category…</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field id="date" label="Date & Time *" error={errors.date}>
                  <input id="date" type="datetime-local" value={form.date} onChange={e => set("date", e.target.value)}
                    className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${errors.date ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"}`} />
                  {!errors.date && <p className="mt-1 text-xs text-slate-400">Must be a future date & time</p>}
                </Field>

                <Field id="capacity" label="Capacity *" error={errors.capacity}>
                  <input id="capacity" type="number" min="1" value={form.capacity} onChange={e => set("capacity", e.target.value)}
                    placeholder="e.g. 300"
                    className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${errors.capacity ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"}`} />
                  {!errors.capacity && <p className="mt-1 text-xs text-slate-400">Total number of seats available</p>}
                </Field>
              </div>
            </div>

            {/* ── Preview Summary ── */}
            {(form.title || form.location || form.category) && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Preview Summary</p>
                <div className={`rounded-xl bg-gradient-to-br ${gradient} p-4 text-white`}>
                  <div className="flex items-start gap-3">
                    {preview && <img src={preview} className="h-12 w-12 rounded-lg object-cover shrink-0" />}
                    <div className="min-w-0">
                      <p className="font-bold leading-snug">{form.title || "Event Title"}</p>
                      <p className="text-xs text-white/75 mt-0.5">
                        {form.location && `📍 ${form.location}`}
                        {form.date && ` · 📅 ${new Date(form.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}`}
                        {form.capacity && ` · 🪑 ${form.capacity} seats`}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Actions ── */}
            <div className="flex gap-3">
              <button type="button" onClick={() => navigate("/admin-event")}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading}
                className={`flex flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${gradient} py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70`}>
                {saving ? (
                  <><svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Creating…</>
                ) : (
                  <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg> Create Event</>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
