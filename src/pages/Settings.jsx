import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileDown,
  FolderKanban,
  Landmark,
  LogOut,
  Moon,
  Smartphone,
  Sun,
  UserCircle,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { usePwa } from "../components/PwaManager";

export default function Settings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { canInstall, isInstalled, isIos, isOnline, promptInstall } = usePwa();

  const sections = [
    {
      title: "Account",
      items: [
        {
          name: "Profile",
          path: "profile",
          icon: UserCircle,
          tone: "primary",
          description: "View and update your account name",
        },
        {
          name: "Initial Balance",
          path: "initial-balance",
          icon: Landmark,
          tone: "primary",
          description: "Set your starting bank balance",
        },
      ],
    },
    {
      title: "Data & Reports",
      items: [
        {
          name: "Daily Records",
          path: "daily-records",
          icon: CalendarDays,
          tone: "secondary",
          description: "Review income & expenses for any day",
        },
        {
          name: "Category Records",
          path: "categories",
          icon: FolderKanban,
          tone: "secondary",
          description: "Browse monthly totals by category",
        },
        {
          name: "Historical Data",
          path: "history-data",
          icon: Clock,
          tone: "secondary",
          description: "Add, edit, or delete past entries",
        },
        {
          name: "Export & Download",
          path: "download",
          icon: FileDown,
          tone: "income",
          description: "Download monthly reports as PDF or CSV",
        },
      ],
    },
    {
      title: "Session",
      items: [
        {
          name: "Sign out",
          path: "logout",
          icon: LogOut,
          tone: "expense",
          description: "Log out from this device",
          danger: true,
        },
      ],
    },
  ];

  const toneStyles = {
    primary: "bg-md-primary-container text-md-on-primary-container",
    secondary: "bg-md-secondary-container text-md-on-secondary-container",
    income: "bg-md-income-container text-md-on-income-container",
    expense: "bg-md-expense-container text-md-on-expense-container",
  };

  const initials = user?.displayName
    ? user.displayName.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : "U";

  return (
    <div className="space-y-6 animate-m3-fade-up max-w-3xl mx-auto">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-md-on-surface">
          Settings
        </h1>
        <p className="text-sm text-md-on-surface-variant mt-0.5">
          Manage your profile, preferences, and financial records.
        </p>
      </header>

      {/* Profile Summary Card */}
      <button
        onClick={() => navigate("/settings/profile")}
        className="w-full text-left flex items-center gap-4 rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 hover:bg-md-surface-low transition"
      >
        <div className="w-14 h-14 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center text-xl font-bold shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-bold text-md-on-surface truncate">
            {user?.displayName || "CashFlow User"}
          </p>
          <p className="text-sm text-md-on-surface-variant truncate">
            {user?.email || "No email linked"}
          </p>
        </div>
        <ChevronRight size={20} className="text-md-on-surface-variant shrink-0" />
      </button>

      {/* Preferences & PWA Status Card */}
      <section className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1 divide-y divide-md-outline-variant/30">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-4 px-5 py-4 hover:bg-md-surface-low transition text-left"
        >
          <div className="w-10 h-10 rounded-2xl bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center shrink-0">
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-md-on-surface">
              Appearance
            </p>
            <p className="text-xs text-md-on-surface-variant">
              Currently using {theme === "dark" ? "Dark" : "Light"} Material 3 theme
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-md-surface-container text-xs font-semibold text-md-on-surface">
            {theme === "dark" ? "Dark" : "Light"}
          </span>
        </button>

        {/* PWA Status & Install */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isInstalled
                ? "bg-md-income-container text-md-on-income-container"
                : "bg-md-primary-container text-md-on-primary-container"
            }`}
          >
            {isInstalled ? <CheckCircle2 size={20} /> : <Smartphone size={20} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-md-on-surface">
              {isInstalled ? "App Installed" : "Install CashFlow App"}
            </p>
            <p className="text-xs text-md-on-surface-variant">
              {isInstalled
                ? "Running in standalone mode with offline caching."
                : canInstall
                ? "Install to home screen for instant offline access."
                : isIos
                ? "On iOS: tap Share, then 'Add to Home Screen'."
                : "Open in a supported browser to install on your device."}
            </p>
          </div>
          {canInstall && (
            <button
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-md-primary text-md-on-primary text-xs font-semibold hover:opacity-90 transition shrink-0"
            >
              <Download size={14} />
              Install
            </button>
          )}
        </div>

        {/* Network Sync Status */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isOnline
                ? "bg-md-income-container text-md-on-income-container"
                : "bg-md-warning-container text-md-on-warning-container"
            }`}
          >
            {isOnline ? <Wifi size={20} /> : <WifiOff size={20} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-md-on-surface">
              Sync Status
            </p>
            <p className="text-xs text-md-on-surface-variant">
              {isOnline
                ? "Online — changes sync in real time with Firebase."
                : "Offline — cached locally and will sync when back online."}
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
              isOnline
                ? "bg-md-income-container text-md-on-income-container"
                : "bg-md-warning-container text-md-on-warning-container"
            }`}
          >
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </section>

      {/* Settings Groups */}
      {sections.map((section) => (
        <section key={section.title} className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-md-on-surface-variant px-2">
            {section.title}
          </h2>
          <div className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1 divide-y divide-md-outline-variant/30">
            {section.items.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(`/settings/${item.path}`)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-md-surface-low transition text-left"
              >
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    toneStyles[item.tone]
                  }`}
                >
                  <item.icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-semibold ${
                      item.danger ? "text-md-expense" : "text-md-on-surface"
                    }`}
                  >
                    {item.name}
                  </p>
                  <p className="text-xs text-md-on-surface-variant mt-0.5">
                    {item.description}
                  </p>
                </div>
                <ChevronRight
                  size={18}
                  className="text-md-on-surface-variant shrink-0"
                />
              </button>
            ))}
          </div>
        </section>
      ))}

      <p className="text-center text-xs text-md-on-surface-variant/70 pt-2">
        CashFlow PWA · Material 3 Edition
      </p>
    </div>
  );
}
