import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks";
import { logoutUser as logoutUserAction } from "../store/authSlice";
import { motion, AnimatePresence } from "framer-motion";
import { NotificationDropdown } from "./NotificationDropdown";

/* ─── Avatar Dropdown ────────────────────────────────────── */
const AvatarDropdown = ({
  user,
  isTransparent,
  onLogout,
}: {
  user: { name?: string; email?: string; role?: string } | null;
  isTransparent: boolean;
  onLogout: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const navigate        = useNavigate();
  const ref             = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initial    = user?.name?.charAt(0).toUpperCase() ?? "U";
  const isAdmin    = user?.role === "ADMIN";

  const menuItems = isAdmin
    ? [
        {
          label: "Dashboard",
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          ),
          onClick: () => { navigate("/dashboard"); setOpen(false); },
        }
      ]
    : [
        {
          label: "My Dashboard",
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
            </svg>
          ),
          onClick: () => { navigate("/user-dashboard"); setOpen(false); },
        }
      ];

  return (
    <div ref={ref} className="relative">
      {/* Avatar button */}
      <button
        id="avatar-btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`group relative flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-all duration-200 ${
          isTransparent ? "hover:bg-white/15" : "hover:bg-slate-100"
        }`}
      >
        {/* Avatar circle */}
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md ring-2 ring-white/50 transition-all group-hover:ring-indigo-300">
          {initial}
          {/* Online dot */}
          <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-white">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </span>
        </div>

        {/* Name (desktop only) */}
        <div className="hidden flex-col items-start sm:flex">
          <span className={`text-[13px] font-semibold leading-none transition-colors ${
            isTransparent ? "text-white" : "text-slate-800"
          }`}>
            {user?.name?.split(" ")[0] ?? "Account"}
          </span>
          <span className={`mt-0.5 text-[10px] font-medium transition-colors ${
            isTransparent ? "text-white/60" : "text-slate-400"
          }`}>
            {user?.role}
          </span>
        </div>

        {/* Chevron */}
        <svg
          className={`hidden h-3.5 w-3.5 transition-all duration-200 sm:block ${
            open ? "rotate-180" : ""
          } ${isTransparent ? "text-white/70" : "text-slate-400"}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/60 ring-1 ring-black/5"
          >
            {/* User header */}
            <div className="border-b border-slate-100 bg-gradient-to-br from-indigo-50 to-violet-50 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm">
                  {initial}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-slate-900">{user?.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                </div>
              </div>
              <div className="mt-2.5">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isAdmin
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {user?.role}
                </span>
              </div>
            </div>

            {/* Menu items */}
            <div className="p-1.5 space-y-0.5">
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <span className="text-slate-400">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            {/* Divider + Logout */}
            <div className="border-t border-slate-100 p-1.5">
              <button
                onClick={() => { setOpen(false); onLogout(); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-all hover:bg-rose-50"
              >
                <svg className="h-4 w-4 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ─── Header ─────────────────────────────────────────────── */
const Header = () => {
  const [isOpen,   setIsOpen]   = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();
  const dispatch  = useAppDispatch();
  const isHome    = location.pathname === "/";

  const { isLoggedIn, user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === "ADMIN";
  const isUser  = isLoggedIn && !isAdmin;

  // Scroll detection
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setIsOpen(false); }, [location]);

  const handleLogout = async () => {
    await dispatch(logoutUserAction());
    navigate("/login");
  };

  // ── Public nav links — always visible for everyone ──────────
  const userLinks = [
    { to: "/",       label: "Home",   end: true  },
    { to: "/events", label: "Events", end: false },
  ];

  const isTransparent = isHome && !scrolled && !isOpen;

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        isTransparent
          ? "border-b border-white/10 bg-transparent"
          : "border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* ── Logo ── */}
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="group inline-flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-sm font-bold text-white shadow-md transition-all group-hover:-translate-y-0.5 group-hover:shadow-indigo-300/50 group-hover:shadow-lg">
              EH
            </span>
            <span className={`text-lg font-bold tracking-tight transition-colors duration-300 ${
              isTransparent ? "text-white" : "text-slate-900"
            }`}>
              Event<span className="text-indigo-500">Hub</span>
            </span>
          </Link>

          {/* ── Desktop Nav ── */}
          <nav className="hidden items-center gap-1 md:flex">
            {/* User page links */}
            {userLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm"
                      : isTransparent
                      ? "text-white/85 hover:bg-white/15 hover:text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Right-side: login/register OR avatar dropdown */}
            <div className="ml-2 flex items-center gap-2">
              {!isLoggedIn ? (
                <>
                  <NavLink
                    to="/login"
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                      isTransparent
                        ? "text-white/85 hover:bg-white/15 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-300/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-indigo-300/40 hover:shadow-lg"
                  >
                    Get Started
                  </NavLink>
                </>
              ) : (
                <>
                  <NotificationDropdown isTransparent={isTransparent} />
                  <AvatarDropdown
                    user={user}
                    isTransparent={isTransparent}
                    onLogout={handleLogout}
                  />
                </>
              )}
            </div>
          </nav>

          {/* ── Mobile hamburger ── */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            className={`inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-xl border transition-all duration-200 md:hidden ${
              isTransparent
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
            }`}
          >
            <span className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${isOpen ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${isOpen ? "opacity-0 scale-x-0" : ""}`} />
            <span className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${isOpen ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ── */}
      <div
        className={`overflow-hidden border-t border-slate-100 bg-white/95 backdrop-blur-xl transition-all duration-500 md:hidden ${
          isOpen ? "max-h-[480px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-1 px-4 py-4">

          {/* User nav links in mobile */}
          {userLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Mobile auth section */}
          <div className="mt-2 border-t border-slate-100 pt-3">
            {!isLoggedIn ? (
              <div className="grid grid-cols-2 gap-2">
                <NavLink
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-2.5 text-center text-sm font-semibold text-white transition hover:opacity-90"
                >
                  Get Started
                </NavLink>
              </div>
            ) : (
              <div className="space-y-1">
                {/* User info card */}
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 ring-1 ring-indigo-100">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm">
                    {user?.name?.charAt(0).toUpperCase() ?? "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isAdmin ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"
                  }`}>
                    {user?.role}
                  </span>
                </div>


                {/* Dashboard (user only) */}
                {isUser && (
                  <button
                    onClick={() => { navigate("/user-dashboard"); setIsOpen(false); }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                    </svg>
                    My Dashboard
                  </button>
                )}

                {/* Dashboard (admin only) */}
                {isAdmin && (
                  <button
                    onClick={() => { navigate("/dashboard"); setIsOpen(false); }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />
                    </svg>
                    Dashboard
                  </button>
                )}

                {/* Logout */}
                <button
                  onClick={() => { handleLogout(); setIsOpen(false); }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <svg className="h-4 w-4 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
