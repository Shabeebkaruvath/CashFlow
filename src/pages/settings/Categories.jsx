import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import {
  ChevronRight,
  FolderKanban,
  Loader2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { auth, db } from "../../firebase/firebase";
import {
  formatCurrency,
  formatDisplayDate,
  getExpenseCategories,
  getIncomeCategories,
} from "../../utils/firestoreHelpers";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import M3Dialog from "../../components/ui/M3Dialog";
import M3EmptyState from "../../components/ui/M3EmptyState";

export default function CategoryRecords() {
  const [entryType, setEntryType] = useState("income");
  const [incomeCategories, setIncomeCategories] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);

  useEffect(() => {
    Promise.all([getIncomeCategories(), getExpenseCategories()])
      .then(([incomes, expenses]) => {
        setIncomeCategories(incomes);
        setExpenseCategories(expenses);
      })
      .catch((err) => console.error("Error fetching categories:", err))
      .finally(() => setLoading(false));
  }, []);

  const openCategory = async (categoryName) => {
    setSelectedCategory(categoryName);
    setRecordsLoading(true);
    setRecords([]);
    try {
      const user = auth.currentUser;
      if (!user) return;
      const now = new Date();
      const monthPrefix = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}`;

      const snap = await getDocs(collection(db, "users", user.uid, "records"));
      const items = [];
      snap.forEach((docSnap) => {
        const date = docSnap.id;
        if (date.startsWith(monthPrefix)) {
          const list = docSnap.data()[entryType] || [];
          list.forEach((entry) => {
            if (entry.category === categoryName) {
              items.push({
                date,
                remark: entry.remark || "",
                amount: Number(entry.amount) || 0,
              });
            }
          });
        }
      });
      items.sort((a, b) => b.date.localeCompare(a.date));
      setRecords(items);
    } catch (err) {
      console.error("Error fetching category records:", err);
    } finally {
      setRecordsLoading(false);
    }
  };

  const isIncome = entryType === "income";
  const activeList = isIncome ? incomeCategories : expenseCategories;
  const totalAmount = records.reduce((s, r) => s + r.amount, 0);

  const grouped = records.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {});

  const monthLabel = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-m3-fade-up">
      <SettingsPageHeader
        title="Category Records"
        subtitle={`Monthly breakdown for ${monthLabel}`}
      />

      {/* Segmented Control */}
      <div className="grid grid-cols-2 rounded-full border border-md-outline-variant p-1 bg-md-surface-low max-w-md mx-auto">
        <button
          onClick={() => setEntryType("income")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition ${
            isIncome
              ? "bg-md-income-container text-md-on-income-container"
              : "text-md-on-surface-variant hover:text-md-on-surface"
          }`}
        >
          <TrendingUp size={16} />
          Income
        </button>
        <button
          onClick={() => setEntryType("expense")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition ${
            !isIncome
              ? "bg-md-expense-container text-md-on-expense-container"
              : "text-md-on-surface-variant hover:text-md-on-surface"
          }`}
        >
          <TrendingDown size={16} />
          Expense
        </button>
      </div>

      {/* Category List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-16 rounded-[20px] bg-md-surface-container animate-pulse"
            />
          ))}
        </div>
      ) : activeList.length === 0 ? (
        <M3EmptyState
          icon={FolderKanban}
          tone={isIncome ? "income" : "expense"}
          title={`No ${entryType} categories`}
          description={`Add categories on the ${isIncome ? "Income" : "Expense"} page first.`}
        />
      ) : (
        <div className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1 divide-y divide-md-outline-variant/30">
          {activeList.map((cat) => (
            <button
              key={cat}
              onClick={() => openCategory(cat)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-md-surface-low transition text-left"
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  isIncome
                    ? "bg-md-income-container text-md-on-income-container"
                    : "bg-md-expense-container text-md-on-expense-container"
                }`}
              >
                <FolderKanban size={19} />
              </div>
              <span className="flex-1 text-sm font-semibold text-md-on-surface truncate">
                {cat}
              </span>
              <ChevronRight
                size={18}
                className="text-md-on-surface-variant shrink-0"
              />
            </button>
          ))}
        </div>
      )}

      {/* Dialog */}
      <M3Dialog
        open={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        title={selectedCategory || ""}
        subtitle={`${isIncome ? "Income" : "Expense"} · ${monthLabel}`}
        icon={isIncome ? TrendingUp : TrendingDown}
        iconTone={isIncome ? "income" : "expense"}
        actions={
          <button
            onClick={() => setSelectedCategory(null)}
            className="px-6 py-2.5 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition"
          >
            Close
          </button>
        }
      >
        {recordsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={24} className="animate-spin text-md-primary" />
          </div>
        ) : records.length === 0 ? (
          <p className="text-sm text-md-on-surface-variant text-center py-6">
            No entries recorded for this category in {monthLabel}.
          </p>
        ) : (
          <div className="space-y-4 py-1">
            <div
              className={`rounded-[18px] p-4 flex items-center justify-between ${
                isIncome
                  ? "bg-md-income-container text-md-on-income-container"
                  : "bg-md-expense-container text-md-on-expense-container"
              }`}
            >
              <span className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Month Total
              </span>
              <span className="text-xl font-bold tabular-nums">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            {Object.entries(grouped).map(([date, items]) => (
              <div key={date} className="space-y-1.5">
                <p className="text-xs font-semibold text-md-on-surface-variant px-1">
                  {formatDisplayDate(date, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </p>
                <ul className="space-y-1.5">
                  {items.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-md-surface-low"
                    >
                      <span className="text-sm text-md-on-surface truncate">
                        {item.remark || "No remark"}
                      </span>
                      <span
                        className={`text-sm font-semibold tabular-nums shrink-0 ${
                          isIncome ? "text-md-income" : "text-md-expense"
                        }`}
                      >
                        {formatCurrency(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </M3Dialog>
    </div>
  );
}
