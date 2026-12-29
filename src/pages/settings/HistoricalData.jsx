import { useCallback, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import {
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { auth, db } from "../../firebase/firebase";
import {
  addExpense,
  addIncome,
  deleteExpense,
  deleteIncome,
  formatCurrency,
  formatDisplayDate,
  getExpenseCategories,
  getIncomeCategories,
  getTodayDate,
  updateExpense,
  updateIncome,
} from "../../utils/firestoreHelpers";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import M3Dialog from "../../components/ui/M3Dialog";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function HistoricalData() {
  const todayStr = getTodayDate();
  const { showSnackbar } = useSnackbar();

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [entryType, setEntryType] = useState("income");
  const [incomeCategories, setIncomeCategories] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const isIncome = entryType === "income";
  const activeCategories = isIncome ? incomeCategories : expenseCategories;

  const loadCategories = useCallback(async () => {
    try {
      const [inc, exp] = await Promise.all([
        getIncomeCategories(),
        getExpenseCategories(),
      ]);
      setIncomeCategories(inc);
      setExpenseCategories(exp);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  }, []);

  const loadEntriesForDate = useCallback(async () => {
    const user = auth.currentUser;
    if (!user || !selectedDate) return;
    setLoadingEntries(true);
    try {
      const snap = await getDoc(
        doc(db, "users", user.uid, "records", selectedDate)
      );
      if (snap.exists()) {
        const list = snap.data()[entryType] || [];
        setEntries(list.map((e) => ({ ...e, amount: Number(e.amount) || 0 })));
      } else {
        setEntries([]);
      }
    } catch (error) {
      console.error("Failed to load entries:", error);
      showSnackbar("Failed to load entries for date", "error");
    } finally {
      setLoadingEntries(false);
    }
  }, [entryType, selectedDate, showSnackbar]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadEntriesForDate();
  }, [loadEntriesForDate]);

  const resetForm = () => {
    setSelectedCategory("");
    setCustomCategory("");
    setAmount("");
    setRemark("");
    setEditingEntry(null);
  };

  const resolvedCategory = (customCategory.trim() || selectedCategory).trim();

  const handleSave = async (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!selectedDate) {
      showSnackbar("Select a date first", "error");
      return;
    }
    if (!resolvedCategory) {
      showSnackbar("Select or enter a category", "error");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showSnackbar("Enter a valid positive amount", "error");
      return;
    }

    setSaving(true);
    try {
      if (editingEntry) {
        const payload = {
          amount: numericAmount,
          category: resolvedCategory,
          remark: remark.trim(),
        };
        const ok = isIncome
          ? await updateIncome(editingEntry, payload, selectedDate)
          : await updateExpense(editingEntry, payload, selectedDate);
        if (!ok) throw new Error("Could not find entry to update");
        showSnackbar("Entry updated", "success");
      } else {
        if (isIncome) {
          await addIncome(numericAmount, resolvedCategory, remark, selectedDate);
        } else {
          await addExpense(numericAmount, resolvedCategory, remark, selectedDate);
        }
        showSnackbar("Entry added to " + formatDisplayDate(selectedDate, { day: "numeric", month: "short" }), "success");
      }
      resetForm();
      await Promise.all([loadEntriesForDate(), loadCategories()]);
    } catch (error) {
      showSnackbar(error.message || "Failed to save entry", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const ok = isIncome
        ? await deleteIncome(deleteTarget, selectedDate)
        : await deleteExpense(deleteTarget, selectedDate);
      if (!ok) throw new Error("Could not find entry to delete");
      setDeleteTarget(null);
      showSnackbar("Entry deleted", "success");
      await loadEntriesForDate();
    } catch (error) {
      showSnackbar(error.message || "Failed to delete entry", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-m3-fade-up">
      <SettingsPageHeader
        title="Historical Data"
        subtitle="Add, edit, or delete entries for any past date"
      />

      {/* Date & Type Card */}
      <section className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 space-y-4">
        <div>
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            Select Date
          </label>
          <input
            type="date"
            max={todayStr}
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              resetForm();
            }}
            className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm font-medium text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />
        </div>

        <div className="grid grid-cols-2 rounded-full border border-md-outline-variant p-1 bg-md-surface-low">
          <button
            type="button"
            onClick={() => {
              setEntryType("income");
              resetForm();
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-full text-sm font-semibold transition ${
              isIncome
                ? "bg-md-income-container text-md-on-income-container"
                : "text-md-on-surface-variant hover:text-md-on-surface"
            }`}
          >
            <TrendingUp size={16} />
            Income
          </button>
          <button
            type="button"
            onClick={() => {
              setEntryType("expense");
              resetForm();
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-full text-sm font-semibold transition ${
              !isIncome
                ? "bg-md-expense-container text-md-on-expense-container"
                : "text-md-on-surface-variant hover:text-md-on-surface"
            }`}
          >
            <TrendingDown size={16} />
            Expense
          </button>
        </div>
      </section>

      {/* Add / Edit Entry Form */}
      <section className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-md-on-surface flex items-center gap-2">
            {editingEntry ? <Pencil size={17} /> : <Plus size={18} />}
            {editingEntry
              ? `Edit ${isIncome ? "Income" : "Expense"}`
              : `Add ${isIncome ? "Income" : "Expense"}`}
          </h2>
          {editingEntry && (
            <button
              onClick={resetForm}
              className="text-xs font-semibold text-md-primary hover:underline"
            >
              Cancel edit
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
              Category
            </label>
            {activeCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2.5">
                {activeCategories.map((cat) => {
                  const selected =
                    selectedCategory === cat && !customCategory.trim();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCustomCategory("");
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                        selected
                          ? isIncome
                            ? "bg-md-income-container border-md-income/40 text-md-on-income-container"
                            : "bg-md-expense-container border-md-expense/40 text-md-on-expense-container"
                          : "border-md-outline-variant text-md-on-surface-variant hover:bg-md-surface-container"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
            <input
              type="text"
              placeholder="Or type a category name..."
              value={customCategory}
              onChange={(e) => {
                setCustomCategory(e.target.value);
                if (e.target.value.trim()) setSelectedCategory("");
              }}
              className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
                Amount (₹)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm font-semibold tabular-nums text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
                Remark (optional)
              </label>
              <input
                type="text"
                placeholder="Description"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`w-full h-11 rounded-full text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-60 ${
              isIncome
                ? "bg-md-income text-md-on-income hover:opacity-90"
                : "bg-md-expense text-md-on-expense hover:opacity-90"
            }`}
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {editingEntry ? "Update Entry" : "Save Entry"}
          </button>
        </form>
      </section>

      {/* Existing Entries for Selected Date */}
      <section className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1">
        <h2 className="text-sm font-bold text-md-on-surface mb-3">
          {isIncome ? "Income" : "Expense"} entries on{" "}
          {formatDisplayDate(selectedDate, { day: "numeric", month: "short", year: "numeric" })}
        </h2>

        {loadingEntries ? (
          <div className="flex justify-center py-6">
            <Loader2 size={22} className="animate-spin text-md-primary" />
          </div>
        ) : entries.length === 0 ? (
          <p className="text-xs italic text-md-on-surface-variant py-4 text-center">
            No {entryType} entries recorded for this date.
          </p>
        ) : (
          <ul className="space-y-2">
            {entries.map((entry, idx) => (
              <li
                key={`${entry.timestamp}-${idx}`}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-md-surface-low"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        isIncome ? "text-md-income" : "text-md-expense"
                      }`}
                    >
                      {formatCurrency(entry.amount)}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-md-surface-container text-md-on-surface-variant">
                      {entry.category}
                    </span>
                  </div>
                  {entry.remark && (
                    <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                      {entry.remark}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setEditingEntry(entry);
                      setSelectedCategory(entry.category);
                      setCustomCategory("");
                      setAmount(String(entry.amount));
                      setRemark(entry.remark || "");
                    }}
                    aria-label="Edit entry"
                    className="p-2 rounded-full text-md-primary hover:bg-md-primary-container/50 transition"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(entry)}
                    aria-label="Delete entry"
                    className="p-2 rounded-full text-md-expense hover:bg-md-expense-container/50 transition"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <M3Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !saving && setDeleteTarget(null)}
        title="Delete Historical Entry?"
        icon={Trash2}
        iconTone="expense"
        maxWidth="max-w-sm"
        actions={
          <>
            <button
              onClick={() => setDeleteTarget(null)}
              disabled={saving}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              disabled={saving}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-expense text-md-on-expense hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-md-on-surface-variant">
          Delete{" "}
          <span className="font-semibold text-md-on-surface">
            {formatCurrency(deleteTarget?.amount || 0)}
          </span>{" "}
          from {formatDisplayDate(selectedDate)}?
        </p>
      </M3Dialog>
    </div>
  );
}
