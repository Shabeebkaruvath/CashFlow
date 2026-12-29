import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp, Loader2 } from "lucide-react";
import M3Dialog from "./ui/M3Dialog";
import {
  addExpense,
  addIncome,
  getExpenseCategories,
  getIncomeCategories,
} from "../utils/firestoreHelpers";
import { useSnackbar } from "./ui/M3Snackbar";

export default function QuickAddSheet({
  open,
  onClose,
  defaultType = "expense",
  onAdded,
}) {
  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [remark, setRemark] = useState("");
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [loadingCats, setLoadingCats] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setType(defaultType);
      setAmount("");
      setCategory("");
      setCustomCategory("");
      setRemark("");
      setLoadingCats(true);
      Promise.all([getIncomeCategories(), getExpenseCategories()])
        .then(([inc, exp]) => {
          setCategories({ income: inc, expense: exp });
        })
        .catch(() => {})
        .finally(() => setLoadingCats(false));
    }
  }, [open, defaultType]);

  const activeCategories = categories[type] || [];
  const resolvedCategory = (customCategory.trim() || category).trim();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showSnackbar("Enter a valid positive amount", "error");
      return;
    }
    if (!resolvedCategory) {
      showSnackbar("Select or enter a category", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (type === "income") {
        await addIncome(numericAmount, resolvedCategory, remark);
      } else {
        await addExpense(numericAmount, resolvedCategory, remark);
      }
      showSnackbar(
        `${type === "income" ? "Income" : "Expense"} saved to ${resolvedCategory}`,
        "success"
      );
      onAdded?.();
      onClose();
    } catch (error) {
      showSnackbar(error.message || "Could not save entry", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <M3Dialog
      open={open}
      onClose={onClose}
      title={type === "income" ? "Quick Add Income" : "Quick Add Expense"}
      subtitle="Saved to today's record"
      icon={type === "income" ? TrendingUp : TrendingDown}
      iconTone={type === "income" ? "income" : "expense"}
      actions={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition flex items-center gap-2 disabled:opacity-60 ${
              type === "income"
                ? "bg-md-income text-md-on-income hover:opacity-90"
                : "bg-md-expense text-md-on-expense hover:opacity-90"
            }`}
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            Save {type === "income" ? "Income" : "Expense"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 py-1">
        {/* M3 Segmented Button */}
        <div className="grid grid-cols-2 rounded-full border border-md-outline-variant p-1 bg-md-surface-low">
          <button
            type="button"
            onClick={() => {
              setType("income");
              setCategory("");
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-medium transition ${
              type === "income"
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
              setType("expense");
              setCategory("");
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-medium transition ${
              type === "expense"
                ? "bg-md-expense-container text-md-on-expense-container"
                : "text-md-on-surface-variant hover:text-md-on-surface"
            }`}
          >
            <TrendingDown size={16} />
            Expense
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            Amount (₹)
          </label>
          <div className="flex items-center rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 focus-within:border-md-primary focus-within:ring-2 focus-within:ring-md-primary/20 transition">
            <span className="text-lg font-semibold text-md-on-surface-variant mr-2">
              ₹
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              className="w-full py-3 bg-transparent text-xl font-semibold tabular-nums text-md-on-surface outline-none"
            />
          </div>
        </div>

        {/* Category chips */}
        <div>
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            Category
          </label>
          {loadingCats ? (
            <div className="flex items-center gap-2 text-xs text-md-on-surface-variant py-2">
              <Loader2 size={14} className="animate-spin" />
              Loading categories...
            </div>
          ) : activeCategories.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-2.5 max-h-28 overflow-y-auto">
              {activeCategories.map((cat) => {
                const selected = category === cat && !customCategory.trim();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setCustomCategory("");
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                      selected
                        ? type === "income"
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
          ) : null}
          <input
            type="text"
            placeholder={
              activeCategories.length > 0
                ? "Or type a new category..."
                : "E.g., Salary, Food, Travel"
            }
            value={customCategory}
            onChange={(e) => {
              setCustomCategory(e.target.value);
              if (e.target.value.trim()) setCategory("");
            }}
            className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />
        </div>

        {/* Remark */}
        <div>
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            Remark (optional)
          </label>
          <input
            type="text"
            placeholder="Add a note..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />
        </div>
      </form>
    </M3Dialog>
  );
}
