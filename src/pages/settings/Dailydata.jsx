import { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { auth, db } from "../../firebase/firebase";
import {
  formatCurrency,
  formatDisplayDate,
  getTodayDate,
  parseLocalDate,
} from "../../utils/firestoreHelpers";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import M3EmptyState from "../../components/ui/M3EmptyState";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function DayRecordChecker() {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [dailyData, setDailyData] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showSnackbar } = useSnackbar();

  const fetchDayData = async (dateToFetch = selectedDate) => {
    if (!dateToFetch) {
      showSnackbar("Please select a date", "error");
      return;
    }
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    setHasSearched(true);
    try {
      const ref = doc(db, "users", user.uid, "records", dateToFetch);
      const snap = await getDoc(ref);
      setDailyData(snap.exists() ? snap.data() : null);
    } catch (err) {
      console.error("Error fetching daily data:", err);
      showSnackbar("Failed to load daily record", "error");
    } finally {
      setLoading(false);
    }
  };

  const shiftDay = (delta) => {
    const parsed = parseLocalDate(selectedDate) || new Date();
    parsed.setDate(parsed.getDate() + delta);
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const d = String(parsed.getDate()).padStart(2, "0");
    const nextDate = `${y}-${m}-${d}`;
    setSelectedDate(nextDate);
    fetchDayData(nextDate);
  };

  const totalIncome = Number(dailyData?.totalIncome) || 0;
  const totalExpense = Number(dailyData?.totalExpense) || 0;
  const net = totalIncome - totalExpense;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-m3-fade-up">
      <SettingsPageHeader
        title="Daily Records"
        subtitle="Inspect both income and expense entries for any date"
      />

      {/* Date Picker Card */}
      <section className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 space-y-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftDay(-1)}
            aria-label="Previous day"
            className="p-2.5 rounded-full bg-md-surface-container text-md-on-surface hover:bg-md-surface-high transition shrink-0"
          >
            <ChevronLeft size={19} />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="flex-1 rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm font-medium text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />

          <button
            onClick={() => shiftDay(1)}
            aria-label="Next day"
            className="p-2.5 rounded-full bg-md-surface-container text-md-on-surface hover:bg-md-surface-high transition shrink-0"
          >
            <ChevronRight size={19} />
          </button>
        </div>

        <button
          onClick={() => fetchDayData()}
          disabled={loading || !selectedDate}
          className="w-full h-11 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <CalendarDays size={16} />
          )}
          View Record
        </button>
      </section>

      {/* Results */}
      {loading ? (
        <div className="h-52 rounded-[24px] bg-md-surface-container animate-pulse" />
      ) : hasSearched && !dailyData ? (
        <M3EmptyState
          icon={CalendarDays}
          title="No records for this date"
          description={`Nothing was logged on ${formatDisplayDate(selectedDate)}.`}
        />
      ) : dailyData ? (
        <section className="space-y-4">
          <p className="text-sm font-semibold text-md-on-surface-variant px-1">
            {formatDisplayDate(selectedDate, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          {/* Summary Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-[20px] bg-md-income-container/70 text-md-on-income-container p-4">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Income
              </p>
              <p className="text-xl font-bold tabular-nums mt-1">
                {formatCurrency(totalIncome)}
              </p>
            </div>
            <div className="rounded-[20px] bg-md-expense-container/70 text-md-on-expense-container p-4">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Expense
              </p>
              <p className="text-xl font-bold tabular-nums mt-1">
                {formatCurrency(totalExpense)}
              </p>
            </div>
            <div className="rounded-[20px] bg-md-secondary-container text-md-on-secondary-container p-4">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Net
              </p>
              <p className="text-xl font-bold tabular-nums mt-1">
                {net >= 0 ? "+" : ""}
                {formatCurrency(net)}
              </p>
            </div>
          </div>

          {/* Income & Expense Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1">
              <h3 className="text-sm font-bold text-md-income flex items-center gap-2 mb-3">
                <TrendingUp size={17} />
                Income ({dailyData.income?.length || 0})
              </h3>
              {dailyData.income?.length ? (
                <ul className="space-y-2">
                  {dailyData.income.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-md-surface-low"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-md-on-surface truncate">
                          {item.remark || item.category}
                        </p>
                        <p className="text-xs text-md-on-surface-variant">
                          {item.category}
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-md-income shrink-0">
                        +{formatCurrency(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs italic text-md-on-surface-variant">
                  No income recorded.
                </p>
              )}
            </div>

            <div className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1">
              <h3 className="text-sm font-bold text-md-expense flex items-center gap-2 mb-3">
                <TrendingDown size={17} />
                Expense ({dailyData.expense?.length || 0})
              </h3>
              {dailyData.expense?.length ? (
                <ul className="space-y-2">
                  {dailyData.expense.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-md-surface-low"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-md-on-surface truncate">
                          {item.remark || item.category}
                        </p>
                        <p className="text-xs text-md-on-surface-variant">
                          {item.category}
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-md-expense shrink-0">
                        -{formatCurrency(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs italic text-md-on-surface-variant">
                  No expenses recorded.
                </p>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
