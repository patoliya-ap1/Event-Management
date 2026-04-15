import { useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { logoutUser } from "../../store/authSlice";
import { ToastContainer } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Nav config ─────────────────────────────────────────── */
const NAV = [
  {
    label: "Overview",
    path: "/dashboard",
    end: true,
    icon: (
      <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    label: "Events",
    path: "/admin-event",
    end: false,
    icon: (
      <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    label: "Bookings",
    path: "/admin-booking",
    end: false,
    icon: (
      <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/admin-profile",
    end: false,
    icon: (
      <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

/* ─── Sidebar ──────────────────────────────────────────────── */
const Sidebar = ({ collapsed, onClose }: { collapsed: boolean; onClose?: () => void }) => {
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();
  const { user }  = useAppSelector((s) => s.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login");
  };

  return (
    <aside
      className={`relative flex h-full flex-col overflow-hidden transition-all duration-300 ease-in-out ${
        collapsed ? "w-[68px]" : "w-[240px]"
      }`}
      style={{ background: "linear-gradient(180deg, #0f1117 0%, #0d1226 100%)" }}
    >
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />

      {/* Logo */}
      <div className={`flex h-16 shrink-0 items-center border-b border-white/[0.06] ${collapsed ? "justify-center px-0" : "gap-3 px-5"}`}>
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 text-xs font-extrabold text-white shadow-lg shadow-indigo-900/50">
          EH
          <div className="absolute inset-0 rounded-xl ring-1 ring-white/20" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-[15px] font-bold text-white tracking-tight">
              Event<span className="text-indigo-400">Hub</span>
            </span>
            <p className="text-[9px] font-medium uppercase tracking-widest text-slate-500">Admin Console</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-4">
        {!collapsed && (
          <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
            Navigation
          </p>
        )}
        {NAV.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `group relative flex items-center rounded-xl transition-all duration-150 ${
                collapsed ? "justify-center p-3" : "gap-3 px-3.5 py-2.5"
              } ${
                isActive
                  ? "bg-indigo-600/15 text-indigo-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`
            }
            title={collapsed ? item.label : undefined}
          >
            {({ isActive }) => (
              <>
                {/* Active left border */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-indigo-400" />
                )}
                <span className={`shrink-0 transition-colors ${isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className={`text-[13.5px] font-medium ${isActive ? "text-indigo-200" : ""}`}>
                    {item.label}
                  </span>
                )}
                {isActive && !collapsed && (
                  <span className="ml-auto flex h-1.5 w-1.5 rounded-full bg-indigo-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-white/[0.06]" />

      {/* User + Logout */}
      <div className="px-2.5 py-3 space-y-1">
        {!collapsed && (
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/[0.06]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md">
              {user?.name?.charAt(0).toUpperCase() ?? "A"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-slate-200">{user?.name ?? "Admin"}</p>
              <p className="truncate text-[10px] text-slate-500">{user?.email}</p>
            </div>
            <span className="ml-auto rounded-md bg-indigo-600/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-400">
              {user?.role}
            </span>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Logout"
          className={`flex w-full items-center rounded-xl text-slate-500 transition-all hover:bg-rose-500/10 hover:text-rose-400 ${
            collapsed ? "justify-center p-3" : "gap-2.5 px-3.5 py-2.5"
          }`}
        >
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          {!collapsed && <span className="text-[13px] font-medium">Sign out</span>}
        </button>
      </div>
    </aside>
  );
};

/* ─── Page titles & breadcrumb ──────────────────────────────  */
const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard":     { title: "Overview",          subtitle: "Platform analytics & activity" },
  "/admin-event":   { title: "Event Management",  subtitle: "Create, edit and manage events" },
  "/admin-booking": { title: "Booking Management", subtitle: "Review and update bookings" },
  "/admin-profile": { title: "My Profile",         subtitle: "Account settings and preferences" },
};

/* ─── AdminLayout ──────────────────────────────────────────── */
export default function AdminLayout() {
  const [collapsed,  setCollapsed]  = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const meta = PAGE_TITLES[location.pathname] ?? { title: "Admin", subtitle: "" };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F0F2F7] font-sans">

      {/* ── Desktop Sidebar ── */}
      <div className="hidden md:flex md:shrink-0 md:shadow-2xl md:shadow-black/30">
        <Sidebar collapsed={collapsed} />
      </div>

      {/* ── Mobile Sidebar Overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="relative z-50 h-full"
            >
              <Sidebar collapsed={false} onClose={() => setMobileOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Main area ── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Top Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="group flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 md:hidden"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            {/* Desktop collapse toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 md:flex"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {collapsed
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                }
              </svg>
            </button>

            {/* Divider */}
            <div className="hidden h-6 w-px bg-slate-200 md:block" />

            {/* Breadcrumb */}
            <div className="flex items-center gap-2">
              <motion.div key={location.pathname} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-[15px] font-bold text-slate-900">{meta.title}</h1>
                {meta.subtitle && (
                  <p className="hidden text-[11px] text-slate-400 sm:block">{meta.subtitle}</p>
                )}
              </motion.div>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Home button */}
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg>
              <span className="hidden sm:inline">Home</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
}
