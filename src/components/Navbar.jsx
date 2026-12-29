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
      {/* Desktop M3 Navigation Drawer (lg+) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[256px] flex-col bg-md-surface-low border-r border-md-outline-variant/40 z-40 px-3 py-5">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 mb-6 rounded-2xl py-1"
        >
          <BrandMark size={36} />
          <div>
            <span className="text-lg font-bold tracking-tight text-md-on-surface block leading-none">
              CashFlow
            </span>
            <span className="text-[11px] text-md-on-surface-variant font-medium">
              Personal Finance
            </span>
          </div>
        </Link>

        {/* M3 Extended FAB inside drawer */}
        <button
          onClick={() => setQuickAddOpen(true)}
          className="mb-5 mx-1 flex items-center justify-center gap-2.5 h-12 rounded-[16px] bg-md-primary-container text-md-on-primary-container font-semibold text-sm m3-elev-1 hover:brightness-95 dark:hover:brightness-110 transition"
        >
          <Plus size={18} />
          Quick Add
        </button>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 h-12 rounded-full text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-md-secondary-container text-md-on-secondary-container font-semibold"
                    : "text-md-on-surface-variant hover:bg-md-surface-container"
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1.5 pt-4 border-t border-md-outline-variant/40">
          {!isOnline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-md-warning-container text-md-on-warning-container text-xs font-medium">
              <WifiOff size={14} />
              <span>Offline mode</span>
            </div>
          )}

          {canInstall && (
            <button
              onClick={promptInstall}
              className="w-full flex items-center gap-3 px-4 h-11 rounded-full text-sm font-medium bg-md-primary text-md-on-primary hover:opacity-90 transition"
            >
              <Download size={18} />
              <span>Install App</span>
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 h-11 rounded-full text-sm font-medium text-md-on-surface-variant hover:bg-md-surface-container transition"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>

          <Link
            to="/settings/profile"
            className="flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-md-surface-container transition"
          >
            <div className="w-9 h-9 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center text-sm font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-md-on-surface truncate leading-tight">
                {user?.displayName || "Account"}
              </p>
              <p className="text-xs text-md-on-surface-variant truncate">
                {user?.email || ""}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Tablet M3 Navigation Rail (md to lg) */}
      <aside className="hidden md:flex lg:hidden fixed inset-y-0 left-0 w-[84px] flex-col items-center bg-md-surface-low border-r border-md-outline-variant/40 z-40 py-5 gap-4">
        <Link to="/" aria-label="CashFlow Home" className="mb-1">
          <BrandMark size={38} />
        </Link>

        <button
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick Add"
          className="w-12 h-12 rounded-[16px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center m3-elev-1 hover:brightness-95 transition"
        >
          <Plus size={22} />
        </button>

        <nav className="flex-1 flex flex-col items-center gap-3 mt-2 w-full">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className="flex flex-col items-center gap-1 w-full group"
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-md-secondary-container text-md-on-secondary-container"
                        : "text-md-on-surface-variant group-hover:bg-md-surface-container"
                    }`}
                  >
                    <item.icon size={20} />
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
              className="w-10 h-10 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center hover:opacity-90 transition"
            >
              <Download size={18} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full text-md-on-surface-variant hover:bg-md-surface-container flex items-center justify-center transition"
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-[84px] lg:ml-[256px]">
        {/* Mobile M3 Top App Bar */}
        <header className="md:hidden sticky top-0 z-30 bg-md-surface/90 backdrop-blur-md border-b border-md-outline-variant/30 pt-safe">
          <div className="h-16 px-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark size={32} />
              <span className="text-xl font-bold tracking-tight text-md-on-surface">
                CashFlow
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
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
                  className="p-2 rounded-full bg-md-primary-container text-md-on-primary-container transition"
                >
                  <Download size={18} />
                </button>
              )}
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-full text-md-on-surface-variant hover:bg-md-surface-container transition"
              >
                {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-7 pb-28 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Floating Action Button (positioned cleanly above Bottom Bar) */}
      {showFab && (
        <button
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick add income or expense"
          className="md:hidden fixed right-4 bottom-24 z-30 h-14 px-4 rounded-[16px] bg-md-primary-container text-md-on-primary-container m3-elev-3 flex items-center gap-2 font-semibold text-sm active:scale-95 transition"
        >
          <Plus size={22} />
          <span>Add</span>
        </button>
      )}

      {/* Mobile M3 Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-md-surface-container/95 backdrop-blur-md border-t border-md-outline-variant/30 pb-safe"
      >
        <div className="grid grid-cols-4 h-[72px] px-2 items-center">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className="flex flex-col items-center justify-center gap-1 py-1"
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`w-16 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                      isActive
                        ? "bg-md-secondary-container text-md-on-secondary-container"
                        : "text-md-on-surface-variant"
                    }`}
                  >
                    <item.icon size={20} strokeWidth={isActive ? 2.3 : 1.9} />
                  </div>
                  <span
                    className={`text-[11px] leading-none transition-colors ${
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
        </div>
      </nav>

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
