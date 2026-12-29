import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDisplayDate,
  getDashboardSummary,
  getTodayDate,
} from "../utils/firestoreHelpers";
import QuickAddSheet from "../components/QuickAddSheet";
import M3EmptyState from "../components/ui/M3EmptyState";

export default function Home() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAdd, setQuickAdd] = useState({ open: false, type: "expense" });

  const loadSummary = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
    const handler = () => loadSummary(true);
    window.addEventListener("cashflow:data-updated", handler);
    return () => window.removeEventListener("cashflow:data-updated", handler);
  }, [loadSummary]);

  const firstName =
    user?.displayName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "there";

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const todayLabel = formatDisplayDate(getTodayDate(), {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const todayNet = (summary?.todayIncome || 0) - (summary?.todayExpense || 0);
  const monthNet = (summary?.monthIncome || 0) - (summary?.monthExpense || 0);
  const trend = summary?.trend || [];
  const maxTrendValue = Math.max(
    1,
    ...trend.flatMap((d) => [d.income, d.expense])
  );

  return (
    <div className="space-y-6 animate-m3-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-md-on-surface-variant">
            {todayLabel}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-md-on-surface mt-0.5">
            {greeting}, {firstName}
          </h1>
        </div>
        <button
          onClick={() => loadSummary(true)}
          disabled={refreshing}
          aria-label="Refresh dashboard"
          className="p-2.5 rounded-full bg-md-surface-container text-md-on-surface-variant hover:bg-md-surface-high transition shrink-0"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Hero Balance Card — M3 Primary Tonal Surface */}
      <section className="relative overflow-hidden rounded-[28px] bg-md-primary text-md-on-primary p-6 sm:p-7 m3-elev-2">
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-10 w-52 h-52 rounded-full bg-black/10"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-85 mb-2">
              <Wallet size={15} />
              <span>Total Balance</span>
            </div>
            {loading ? (
              <div className="h-10 w-48 rounded-xl bg-white/20 animate-pulse" />
            ) : (
              <p className="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight">
                {formatCurrency(summary?.bankBalance || 0)}
              </p>
            )}
            <p className="text-xs sm:text-sm opacity-80 mt-2">
              Today&apos;s net:{" "}
              <span className="font-semibold tabular-nums">
                {todayNet >= 0 ? "+" : ""}
                {formatCompactCurrency(todayNet)}
              </span>
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setQuickAdd({ open: true, type: "income" })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/18 hover:bg-white/28 text-md-on-primary text-sm font-semibold transition backdrop-blur-sm"
            >
              <Plus size={16} />
              Income
            </button>
            <button
              onClick={() => setQuickAdd({ open: true, type: "expense" })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-md-surface-lowest text-md-on-surface hover:opacity-92 text-sm font-semibold transition"
            >
              <Plus size={16} />
              Expense
            </button>
          </div>
        </div>
      </section>

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Today Income */}
        <Link
          to="/income"
          className="group rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 hover:bg-md-surface-low transition flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-md-income-container text-md-on-income-container flex items-center justify-center">
              <TrendingUp size={22} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-md-surface-container text-md-on-surface-variant">
              Today
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-md-on-surface-variant">
              Income
            </p>
            {loading ? (
              <div className="h-7 w-28 rounded-lg bg-md-surface-container animate-pulse mt-1" />
            ) : (
              <p className="text-2xl font-bold tabular-nums text-md-income mt-0.5">
                {formatCurrency(summary?.todayIncome || 0)}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-md-primary pt-2 border-t border-md-outline-variant/30">
            <span>Manage income</span>
            <ArrowRight
              size={15}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </div>
        </Link>

        {/* Today Expense */}
        <Link
          to="/expense"
          className="group rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 hover:bg-md-surface-low transition flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-md-expense-container text-md-on-expense-container flex items-center justify-center">
              <TrendingDown size={22} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-md-surface-container text-md-on-surface-variant">
              Today
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-md-on-surface-variant">
              Expense
            </p>
            {loading ? (
              <div className="h-7 w-28 rounded-lg bg-md-surface-container animate-pulse mt-1" />
            ) : (
              <p className="text-2xl font-bold tabular-nums text-md-expense mt-0.5">
                {formatCurrency(summary?.todayExpense || 0)}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-md-primary pt-2 border-t border-md-outline-variant/30">
            <span>Manage expenses</span>
            <ArrowRight
              size={15}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </div>
        </Link>

        {/* Monthly Snapshot */}
        <Link
          to="/settings/daily-records"
          className="group sm:col-span-2 lg:col-span-1 rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 hover:bg-md-surface-low transition flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center">
              <CalendarDays size={22} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-md-surface-container text-md-on-surface-variant">
              This month
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-md-on-surface-variant">
              Net Cash Flow
            </p>
            {loading ? (
              <div className="h-7 w-28 rounded-lg bg-md-surface-container animate-pulse mt-1" />
            ) : (
              <p
                className={`text-2xl font-bold tabular-nums mt-0.5 ${
                  monthNet >= 0 ? "text-md-income" : "text-md-expense"
                }`}
              >
                {monthNet >= 0 ? "+" : ""}
                {formatCurrency(monthNet)}
              </p>
            )}
            {!loading && (
              <p className="text-[11px] text-md-on-surface-variant mt-1 tabular-nums">
                In {formatCompactCurrency(summary?.monthIncome || 0)} · Out{" "}
                {formatCompactCurrency(summary?.monthExpense || 0)}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-md-primary pt-2 border-t border-md-outline-variant/30">
            <span>Daily records</span>
            <ArrowRight
              size={15}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </div>
        </Link>
      </section>

      {/* 7-Day Activity & Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* 7-Day Cash Flow Chart */}
        <div className="lg:col-span-2 rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-md-on-surface">
                7-Day Trend
              </h2>
              <p className="text-xs text-md-on-surface-variant">
                Income vs expense
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-md-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-md-income" />
                In
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-md-expense" />
                Out
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex-1 min-h-[180px] rounded-2xl bg-md-surface-container animate-pulse" />
          ) : (
            <div className="flex-1 flex items-end justify-between gap-2 min-h-[180px] pt-4">
              {trend.map((day) => {
                const incH = Math.max(
                  day.income > 0 ? 6 : 2,
                  Math.round((day.income / maxTrendValue) * 128)
                );
                const expH = Math.max(
                  day.expense > 0 ? 6 : 2,
                  Math.round((day.expense / maxTrendValue) * 128)
                );
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-2"
                    title={`${formatDisplayDate(day.date)}\nIncome: ${formatCurrency(
                      day.income
                    )}\nExpense: ${formatCurrency(day.expense)}`}
                  >
                    <div className="h-[132px] w-full flex items-end justify-center gap-1">
                      <div
                        style={{ height: `${incH}px` }}
                        className={`w-2.5 sm:w-3 rounded-t-full transition-all duration-500 ${
                          day.income > 0
                            ? "bg-md-income"
                            : "bg-md-surface-highest"
                        }`}
                      />
                      <div
                        style={{ height: `${expH}px` }}
                        className={`w-2.5 sm:w-3 rounded-t-full transition-all duration-500 ${
                          day.expense > 0
                            ? "bg-md-expense"
                            : "bg-md-surface-highest"
                        }`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-md-on-surface-variant">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-3 rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-md-on-surface">
                Recent Activity
              </h2>
              <p className="text-xs text-md-on-surface-variant">
                Latest income & expense entries
              </p>
            </div>
            <Link
              to="/settings/history-data"
              className="text-xs font-semibold text-md-primary hover:underline"
            >
              Add past entry
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-14 rounded-2xl bg-md-surface-container animate-pulse"
                />
              ))}
            </div>
          ) : summary?.recentTransactions?.length ? (
            <ul className="divide-y divide-md-outline-variant/30">
              {summary.recentTransactions.map((tx, idx) => {
                const isIncome = tx.type === "income";
                return (
                  <li
                    key={`${tx.date}-${tx.timestamp}-${idx}`}
                    className="flex items-center gap-3.5 py-3 first:pt-1 last:pb-1"
                  >
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? "bg-md-income-container text-md-on-income-container"
                          : "bg-md-expense-container text-md-on-expense-container"
                      }`}
                    >
                      {isIncome ? (
                        <TrendingUp size={18} />
                      ) : (
                        <TrendingDown size={18} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-md-on-surface truncate">
                        {tx.remark || tx.category}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-md-on-surface-variant mt-0.5">
                        <span className="truncate">{tx.category}</span>
                        <span>•</span>
                        <span className="shrink-0">
                          {formatDisplayDate(tx.date, {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums shrink-0 ${
                        isIncome ? "text-md-income" : "text-md-expense"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCompactCurrency(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <M3EmptyState
              icon={Wallet}
              title="No transactions yet"
              description="Tap Income or Expense above to record your first cash flow entry."
            />
          )}
        </div>
      </section>

      <QuickAddSheet
        open={quickAdd.open}
        defaultType={quickAdd.type}
        onClose={() => setQuickAdd((prev) => ({ ...prev, open: false }))}
        onAdded={() => loadSummary(true)}
      />
    </div>
  );
}
