import { useEffect, useState } from "react";
import { apiClient } from "../../api/axiosInstance";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { useAppDispatch } from "../../hooks";
import { fetchCurrentUser } from "../../store/authSlice";

// ── Avatar colour palette ─────────────────────────────────
const AVATAR_COLORS = [
  { key: "indigo",  bg: "from-indigo-500 to-blue-600",     ring: "ring-indigo-300" },
  { key: "purple",  bg: "from-purple-500 to-violet-600",   ring: "ring-purple-300" },
  { key: "rose",    bg: "from-rose-500 to-pink-600",       ring: "ring-rose-300" },
  { key: "emerald", bg: "from-emerald-500 to-teal-600",    ring: "ring-emerald-300" },
  { key: "amber",   bg: "from-amber-500 to-orange-500",    ring: "ring-amber-300" },
  { key: "cyan",    bg: "from-cyan-500 to-sky-600",        ring: "ring-cyan-300" },
];
const getAvatarGradient = (color?: string | null) =>
  AVATAR_COLORS.find((c) => c.key === color) ?? AVATAR_COLORS[0];

// ── Stat Card ─────────────────────────────────────────────
const StatCard = ({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) => (
  <div className={`flex items-center gap-3 rounded-2xl border p-4 ${color}`}>
    <span className="text-2xl">{icon}</span>
    <div>
      <p className="text-2xl font-extrabold text-slate-800">{value.toLocaleString()}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  </div>
);

// ── Inline Field ──────────────────────────────────────────
const Field = ({
  label, id, value, onChange, type = "text", placeholder, maxLength, textarea,
}: {
  label: string; id: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; maxLength?: number; textarea?: boolean;
}) => (
  <div className="space-y-1">
    <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </label>
    {textarea ? (
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={3}
        className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
    ) : (
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
    )}
  </div>
);

// ── Password strength ─────────────────────────────────────
const PasswordStrength = ({ password }: { password: string }) => {
  if (!password) return null;
  const checks = [password.length >= 6, /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)];
  const score = checks.filter(Boolean).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "bg-rose-400", "bg-amber-400", "bg-blue-400", "bg-emerald-400"];
  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= score ? colors[score] : "bg-slate-200"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${score <= 1 ? "text-rose-500" : score === 2 ? "text-amber-500" : score === 3 ? "text-blue-500" : "text-emerald-500"}`}>
        {labels[score]}
      </p>
    </div>
  );
};

// ── Section Wrapper ───────────────────────────────────────
const Section = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
    <div className="mb-5">
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {children}
  </div>
);

// ── Main Component ────────────────────────────────────────
const STATUS_BADGE: Record<string, string> = {
  APPROVED:  "bg-emerald-100 text-emerald-700",
  PENDING:   "bg-amber-100 text-amber-700",
  REJECTED:  "bg-rose-100 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};

export default function AdminProfile() {
  const dispatch = useAppDispatch();

  // Profile data
  const [profile,  setProfile]  = useState<any>(null);
  const [loading,  setLoading]  = useState(true);

  // Edit form
  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [phone,       setPhone]       = useState("");
  const [bio,         setBio]         = useState("");
  const [avatarColor, setAvatarColor] = useState("indigo");
  const [savingInfo,  setSavingInfo]  = useState(false);

  // Password form
  const [currentPwd,  setCurrentPwd]  = useState("");
  const [newPwd,      setNewPwd]      = useState("");
  const [confirmPwd,  setConfirmPwd]  = useState("");
  const [savingPwd,   setSavingPwd]   = useState(false);
  const [pwdError,    setPwdError]    = useState("");

  // ── Fetch ──────────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/users/admin/profile");
      const data = res.data?.data;
      setProfile(data);
      setName(data?.name ?? "");
      setEmail(data?.email ?? "");
      setPhone(data?.phone ?? "");
      setBio(data?.bio ?? "");
      setAvatarColor(data?.avatarColor ?? "indigo");
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  // ── Save info ──────────────────────────────────────────
  const handleSaveInfo = async () => {
    if (!name.trim() || !email.trim()) { toast.error("Name and email are required"); return; }
    try {
      setSavingInfo(true);
      await apiClient.put(`/users/${profile.id}`, { name, email, phone, bio, avatarColor });
      toast.success("Profile updated ✅");
      await fetchProfile();
      dispatch(fetchCurrentUser()); // sync Redux store
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSavingInfo(false);
    }
  };

  // ── Change password ────────────────────────────────────
  const handleChangePassword = async () => {
    setPwdError("");
    if (!currentPwd || !newPwd || !confirmPwd) { setPwdError("All password fields are required"); return; }
    if (newPwd.length < 6)                     { setPwdError("New password must be at least 6 characters"); return; }
    if (newPwd !== confirmPwd)                 { setPwdError("Passwords do not match"); return; }
    if (newPwd === currentPwd)                 { setPwdError("New password must be different from current"); return; }
    try {
      setSavingPwd(true);
      await apiClient.put("/users/admin/change-password", { currentPassword: currentPwd, newPassword: newPwd });
      toast.success("Password changed successfully 🔒");
      setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
    } catch (err: any) {
      setPwdError(err?.response?.data?.message || "Password change failed");
    } finally {
      setSavingPwd(false);
    }
  };

  const avatar = getAvatarGradient(avatarColor);

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Profile</h2>
        <p className="text-sm text-slate-500 mt-0.5">Manage your admin account details and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left Column: Profile Card + Stats ── */}
        <div className="space-y-5">

          {/* Profile card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 text-center"
          >
            {/* Avatar */}
            <div className="flex justify-center mb-4">
              <div className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${avatar.bg} text-3xl font-extrabold text-white ring-4 ${avatar.ring} shadow-lg`}>
                {profile?.name?.charAt(0).toUpperCase() ?? "A"}
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900">{profile?.name}</h3>
            <p className="text-sm text-slate-500 mt-0.5">{profile?.email}</p>

            {/* Role badge */}
            <div className="mt-3 flex justify-center">
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                {profile?.role}
              </span>
            </div>

            {/* Member since */}
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Member since</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-700">
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                  : "—"}
              </p>
            </div>

            {/* Phone & bio preview */}
            {profile?.phone && (
              <div className="mt-3 flex items-center justify-center gap-1.5 text-sm text-slate-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                {profile.phone}
              </div>
            )}
            {profile?.bio && (
              <p className="mt-2 text-xs text-slate-500 italic line-clamp-3">"{profile.bio}"</p>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-3"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 px-1">Platform Stats</p>
            <StatCard icon="📅" label="Total Events"   value={profile?.stats?.totalEvents   ?? 0} color="border-indigo-100 bg-indigo-50" />
            <StatCard icon="🎟️" label="Total Bookings" value={profile?.stats?.totalBookings ?? 0} color="border-emerald-100 bg-emerald-50" />
            <StatCard icon="👥" label="Total Users"    value={profile?.stats?.totalUsers    ?? 0} color="border-purple-100 bg-purple-50" />
          </motion.div>
        </div>

        {/* ── Right Column: Edit + Password ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Edit Profile */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Section title="Edit Profile" subtitle="Update your personal information">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field id="name"  label="Full Name *" value={name}  onChange={setName}  placeholder="John Doe" />
                  <Field id="email" label="Email *"     value={email} onChange={setEmail} type="email" placeholder="admin@example.com" />
                </div>
                <Field id="phone" label="Phone" value={phone} onChange={setPhone} placeholder="+91 98765 43210" />
                <Field id="bio"   label="Bio"   value={bio}   onChange={setBio}   placeholder="Tell something about yourself…" textarea maxLength={300} />
                {bio && <p className="text-right text-xs text-slate-400">{bio.length}/300</p>}

                {/* Avatar colour picker */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Avatar Colour</p>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c.key}
                        onClick={() => setAvatarColor(c.key)}
                        title={c.key}
                        className={`h-8 w-8 rounded-full bg-gradient-to-br ${c.bg} transition-all hover:scale-110 ${
                          avatarColor === c.key ? `ring-2 ring-offset-2 ${c.ring} scale-110` : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveInfo}
                  disabled={savingInfo}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70 hover:bg-indigo-700 transition hover:-translate-y-0.5"
                >
                  {savingInfo && <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                  {savingInfo ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </Section>
          </motion.div>

          {/* Change Password */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Section title="Change Password" subtitle="Keep your account secure with a strong password">
              <div className="space-y-4">
                <Field id="currentPwd" label="Current Password" value={currentPwd} onChange={setCurrentPwd} type="password" placeholder="Your current password" />
                <Field id="newPwd"     label="New Password"     value={newPwd}     onChange={(v) => { setNewPwd(v); setPwdError(""); }} type="password" placeholder="Min. 6 characters" />
                {newPwd && <PasswordStrength password={newPwd} />}
                <Field id="confirmPwd" label="Confirm New Password" value={confirmPwd} onChange={(v) => { setConfirmPwd(v); setPwdError(""); }} type="password" placeholder="Repeat new password" />

                {pwdError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    {pwdError}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleChangePassword}
                  disabled={savingPwd}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70 hover:bg-slate-900 transition hover:-translate-y-0.5"
                >
                  {savingPwd && <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                  {savingPwd ? "Updating…" : "🔒 Update Password"}
                </button>
              </div>
            </Section>
          </motion.div>

          {/* Recent Activity */}
          {profile?.recentBookings?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Section title="Recent Booking Activity" subtitle="Last 5 bookings across the platform">
                <div className="space-y-2">
                  {profile.recentBookings.map((b: any, i: number) => (
                    <div key={b.id ?? i} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {b.user?.name?.charAt(0).toUpperCase() ?? "?"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800 line-clamp-1">{b.event?.title}</p>
                          <p className="text-xs text-slate-500">{b.user?.name} · {b.user?.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[b.status] ?? "bg-slate-100 text-slate-600"}`}>
                          {b.status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(b.event?.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
