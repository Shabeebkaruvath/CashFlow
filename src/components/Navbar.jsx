import { useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import {
  Home,
  TrendingUp,
  TrendingDown,
  Settings,
  Sun,
  Moon,
  Download,
  Plus,
  WifiOff,
} from "lucide-react";
import BrandMark from "./BrandMark";
import { useTheme } from "../context/ThemeContext";
import { usePwa } from "./PwaManager";
import { useAuth } from "../context/AuthContext";
import QuickAddSheet from "./QuickAddSheet";

const navItems = [
  { name: "Home", path: "/", icon: Home, end: true },
  { name: "Income", path: "/income", icon: TrendingUp },
  { name: "Expense", path: "/expense", icon: TrendingDown },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { canInstall, promptInstall, isOnline } = usePwa();
  const { user } = useAuth();
  const location = useLocation();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const initials = user?.displayName
    ? user.displayName.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : "U";

  const showFab = location.pathname === "/";

  return (
    <div className="min-h-dvh bg-md-surface text-md-on-surface flex">
      {/* ── Desktop M3 Expressive Floating Navigation Drawer (lg+) ── */}
      <aside className="hidden lg:flex fixed inset-y-3 left-3 w-[252px] flex-col rounded-[2rem] bg-md-surface-low/85 backdrop-blur-2xl border border-md-outline-variant/30 shadow-[0_8px_32px_rgba(0,0,0,0.08)] z-40 p-3.5">
        <Link
          to="/"
          className="group flex items-center gap-3 px-2.5 py-2 mb-5 rounded-full transition-colors hover:bg-md-on-surface/5"
        >
          <div className="transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:rotate-6">
            <BrandMark size={36} />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-md-on-surface block leading-none">
              CashFlow
            </span>
            <span className="text-[11px] text-md-on-surface-variant font-medium">
              Personal Finance
            </span>
          </div>
        </Link>

        {/* M3 Expressive Pill Extended FAB */}
        <button
          onClick={() => setQuickAddOpen(true)}
          className="mb-5 flex items-center justify-center gap-2 h-12 rounded-full bg-md-primary text-md-on-primary font-semibold text-sm shadow-sm transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:brightness-110 active:scale-95 cursor-pointer"
        >
          <Plus size={18} strokeWidth={2.4} />
          <span>Quick Add</span>
        </button>

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 h-12 rounded-full text-sm transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 ${
                  isActive
                    ? "bg-md-secondary-container text-md-on-secondary-container font-semibold shadow-sm"
                    : "text-md-on-surface-variant font-medium hover:bg-md-surface-container hover:text-md-on-surface"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={19} strokeWidth={isActive ? 2.4 : 1.85} />
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1.5 pt-4 border-t border-md-outline-variant/30">
          {!isOnline && (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-md-warning-container text-md-on-warning-container text-xs font-semibold">
              <WifiOff size={14} />
              <span>Offline mode</span>
            </div>
          )}

          {canInstall && (
            <button
              onClick={promptInstall}
              className="w-full flex items-center gap-3 px-4 h-11 rounded-full text-sm font-medium bg-md-primary-container text-md-on-primary-container hover:brightness-95 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <Download size={18} strokeWidth={2.1} />
              <span>Install App</span>
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 h-11 rounded-full text-sm font-medium text-md-on-surface-variant hover:bg-md-surface-container hover:text-md-on-surface active:scale-95 transition-all duration-200 cursor-pointer"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>

          <Link
            to="/settings/profile"
            className="flex items-center gap-3 px-2.5 py-2 rounded-full bg-md-surface-container-lowest/60 border border-md-outline-variant/25 hover:bg-md-surface-container transition-all duration-200 active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center text-sm font-semibold shrink-0 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-md-on-surface truncate leading-tight">
                {user?.displayName || "Account"}
              </p>
              <p className="text-xs text-md-on-surface-variant truncate">
                {user?.email || ""}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* ── Tablet M3 Expressive Floating Navigation Rail (md to lg) ── */}
      <aside className="hidden md:flex lg:hidden fixed inset-y-3 left-3 w-[80px] flex-col items-center rounded-[2rem] bg-md-surface-low/85 backdrop-blur-2xl border border-md-outline-variant/30 shadow-[0_8px_32px_rgba(0,0,0,0.08)] z-40 py-5 gap-4">
        <Link to="/" aria-label="CashFlow Home" className="mb-1">
          <BrandMark size={38} />
        </Link>

        <button
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick Add"
          className="w-12 h-12 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center shadow-sm transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:brightness-110 active:scale-90 cursor-pointer"
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>

        <nav className="flex-1 flex flex-col items-center gap-3 mt-2 w-full">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className="flex flex-col items-center gap-1 w-full group active:scale-95 transition-transform duration-150"
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`h-8 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                      isActive
                        ? "w-14 bg-md-secondary-container text-md-on-secondary-container shadow-sm"
                        : "w-10 text-md-on-surface-variant group-hover:bg-md-surface-container"
                    }`}
                  >
                    <item.icon size={19} strokeWidth={isActive ? 2.4 : 1.85} />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isActive
                        ? "text-md-on-surface font-semibold"
                        : "text-md-on-surface-variant"
                    }`}
                  >
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-2">
          {canInstall && (
            <button
              onClick={promptInstall}
              aria-label="Install app"
              className="w-10 h-10 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center active:scale-90 transition cursor-pointer"
            >
              <Download size={18} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full text-md-on-surface-variant bg-md-surface-container-highest/50 hover:bg-md-secondary-container hover:text-md-on-secondary-container flex items-center justify-center active:scale-90 transition-all duration-200 cursor-pointer"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-[96px] lg:ml-[268px]">
        {/* Mobile M3 Expressive Floating Pill Top Bar */}
        <header className="md:hidden sticky top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none">
          <div className="pointer-events-auto h-14 px-2.5 flex items-center justify-between rounded-full bg-md-surface-container/85 backdrop-blur-2xl border border-md-outline-variant/30 shadow-[0_6px_24px_rgba(0,0,0,0.08)]">
            <Link
              to="/"
              className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full active:scale-95 transition-transform"
            >
              <BrandMark size={30} />
              <span className="text-lg font-bold tracking-tight text-md-on-surface">
                CashFlow
              </span>
            </Link>

            <div className="flex items-center gap-1.5 pr-0.5">
              {!isOnline && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-md-warning-container text-md-on-warning-container text-[11px] font-semibold">
                  <WifiOff size={12} />
                  Offline
                </span>
              )}
              {canInstall && (
                <button
                  onClick={promptInstall}
                  aria-label="Install CashFlow"
                  className="w-9 h-9 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center active:scale-90 transition cursor-pointer"
                >
                  <Download size={17} />
                </button>
              )}
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-9 h-9 rounded-full bg-md-surface-container-highest/60 text-md-on-surface-variant hover:text-md-on-surface flex items-center justify-center active:scale-90 transition cursor-pointer"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 md:pt-7 pb-32 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* ── Mobile Floating Pill Action Button (above Floating Dock) ── */}
      {showFab && (
        <button
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick add income or expense"
          className="md:hidden fixed right-4 bottom-24 z-30 h-13 px-5 rounded-full bg-md-primary text-md-on-primary shadow-[0_10px_28px_rgba(0,0,0,0.2)] flex items-center gap-2 font-semibold text-sm active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <Plus size={20} strokeWidth={2.5} />
          <span>Add</span>
        </button>
      )}

      {/* ── Mobile M3 Expressive Floating Pill Dock ── */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto max-w-sm mx-auto h-[72px] px-2 rounded-full bg-md-surface-container-high/90 backdrop-blur-2xl border border-md-outline-variant/35 shadow-[0_12px_36px_rgba(0,0,0,0.18)] flex items-center justify-around"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className="flex-1 h-full flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform duration-150"
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`h-8 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                      isActive
                        ? "w-14 bg-md-secondary-container text-md-on-secondary-container shadow-sm"
                        : "w-10 text-md-on-surface-variant"
                    }`}
                  >
                    <item.icon size={19} strokeWidth={isActive ? 2.4 : 1.85} />
                  </div>
                  <span
                    className={`text-[11px] leading-tight transition-colors ${
                      isActive
                        ? "text-md-on-surface font-semibold"
                        : "text-md-on-surface-variant font-medium"
                    }`}
                  >
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <QuickAddSheet
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onAdded={() => {
          window.dispatchEvent(new CustomEvent("cashflow:data-updated"));
        }}
      />
    </div>
  );
}