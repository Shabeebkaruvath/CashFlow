import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FolderPlus,
  Loader2,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  addExpense,
  addExpenseCategory,
  addIncome,
  addIncomeCategory,
  deleteExpense,
  deleteExpenseCategory,
  deleteIncome,
  deleteIncomeCategory,
  formatCurrency,
  formatDisplayDate,
  getExpenseCategories,
  getIncomeCategories,
  getTodayDate,
  getTodayExpenses,
  getTodayIncomes,
  updateExpense,
  updateExpenseCategory,
  updateIncome,
  updateIncomeCategory,
} from "../utils/firestoreHelpers";
import M3Dialog from "./ui/M3Dialog";
import M3EmptyState from "./ui/M3EmptyState";
import { useSnackbar } from "./ui/M3Snackbar";

export default function TransactionCategoryPage({ type = "income" }) {
  const isIncome = type === "income";
  const label = isIncome ? "Income" : "Expense";
  const Icon = isIncome ? TrendingUp : TrendingDown;
  const { showSnackbar } = useSnackbar();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Dropdown state (single ID ensures only one menu is open at a time)
  const [openMenuId, setOpenMenuId] = useState(null);

  // Entry add/edit dialog state
  const [entryModal, setEntryModal] = useState(null); // { mode: 'add'|'edit', categoryName, entry? }
  const [entryForm, setEntryForm] = useState({ amount: "", remark: "" });

  // Category edit dialog state
  const [editCatModal, setEditCatModal] = useState(null); // { oldName }
  const [editCatName, setEditCatName] = useState("");

  // Delete confirmation dialogs
  const [deleteEntryTarget, setDeleteEntryTarget] = useState(null); // { categoryName, entry }
  const [deleteCatTarget, setDeleteCatTarget] = useState(null); // categoryName

  const [submitting, setSubmitting] = useState(false);

  const api = useMemo(
    () =>
      isIncome
        ? {
            getCategories: getIncomeCategories,
            getToday: getTodayIncomes,
            addCat: addIncomeCategory,
            updateCat: updateIncomeCategory,
            deleteCat: deleteIncomeCategory,
            addItem: addIncome,
            updateItem: updateIncome,
            deleteItem: deleteIncome,
            entriesProp: "incomes",
          }
        : {
            getCategories: getExpenseCategories,
            getToday: getTodayExpenses,
            addCat: addExpenseCategory,
            updateCat: updateExpenseCategory,
            deleteCat: deleteExpenseCategory,
            addItem: addExpense,
            updateItem: updateExpense,
            deleteItem: deleteExpense,
            entriesProp: "expenses",
          },
    [isIncome]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [savedCats, todayGrouped] = await Promise.all([
        api.getCategories(),
        api.getToday(),
      ]);

      const merged = savedCats.map((name) => {
        const match = todayGrouped.find((g) => g.name === name);
        return {
          name,
          entries: match
            ? match[api.entriesProp].map((item) => ({
                ...item,
                amount: Number(item.amount) || 0,
              }))
            : [],
        };
      });

      setCategories(merged);
    } catch (error) {
      console.error(`Failed to load ${type}s:`, error);
      showSnackbar(`Failed to load ${type} data`, "error");
    } finally {
      setLoading(false);
    }
  }, [api, showSnackbar, type]);

  useEffect(() => {
    loadData();
    const onExternalUpdate = () => loadData();
    window.addEventListener("cashflow:data-updated", onExternalUpdate);
    return () =>
      window.removeEventListener("cashflow:data-updated", onExternalUpdate);
  }, [loadData]);

  // Close menus on outside click
  useEffect(() => {
    if (!openMenuId) return;
    const handleClick = () => setOpenMenuId(null);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [openMenuId]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) {
      showSnackbar("Category name cannot be empty", "error");
      return;
    }
    setAddingCat(true);
    try {
      await api.addCat(trimmed);
      setCategories((prev) =>
        [...prev, { name: trimmed, entries: [] }].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
      setNewCategory("");
      showSnackbar(`Added "${trimmed}" category`, "success");
    } catch (error) {
      showSnackbar(error.message || "Could not add category", "error");
    } finally {
      setAddingCat(false);
    }
  };

  const handleSaveEntry = async (e) => {
    e?.preventDefault();
    if (!entryModal) return;

    const numericAmount = parseFloat(entryForm.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showSnackbar("Enter a valid positive amount", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (entryModal.mode === "add") {
        const created = await api.addItem(
          numericAmount,
          entryModal.categoryName,
          entryForm.remark
        );
        setCategories((prev) =>
          prev.map((cat) =>
            cat.name === entryModal.categoryName
              ? { ...cat, entries: [...cat.entries, created] }
              : cat
          )
        );
        showSnackbar(`${label} added`, "success");
      } else {
        const updatedFields = {
          amount: numericAmount,
          remark: entryForm.remark,
          category: entryModal.entry.category,
        };
        const ok = await api.updateItem(entryModal.entry, updatedFields);
        if (!ok) throw new Error("Entry not found in database");
        setCategories((prev) =>
          prev.map((cat) =>
            cat.name === entryModal.categoryName
              ? {
                  ...cat,
                  entries: cat.entries.map((item) =>
                    item.timestamp === entryModal.entry.timestamp &&
                    item.amount === entryModal.entry.amount
                      ? { ...item, ...updatedFields }
                      : item
                  ),
                }
              : cat
          )
        );
        showSnackbar(`${label} updated`, "success");
      }
      setEntryModal(null);
      setEntryForm({ amount: "", remark: "" });
    } catch (error) {
      showSnackbar(error.message || `Could not save ${type}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeleteEntry = async () => {
    if (!deleteEntryTarget) return;
    setSubmitting(true);
    try {
      const ok = await api.deleteItem(deleteEntryTarget.entry);
      if (!ok) throw new Error("Entry not found");
      setCategories((prev) =>
        prev.map((cat) =>
          cat.name === deleteEntryTarget.categoryName
            ? {
                ...cat,
                entries: cat.entries.filter(
                  (item) =>
                    !(
                      item.timestamp === deleteEntryTarget.entry.timestamp &&
                      item.amount === deleteEntryTarget.entry.amount &&
                      (item.remark || "") ===
                        (deleteEntryTarget.entry.remark || "")
                    )
                ),
              }
            : cat
        )
      );
      setDeleteEntryTarget(null);
      showSnackbar(`${label} deleted`, "success");
    } catch (error) {
      showSnackbar(error.message || `Could not delete ${type}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRenameCategory = async (e) => {
    e?.preventDefault();
    if (!editCatModal) return;
    const newName = editCatName.trim();
    if (!newName) {
      showSnackbar("Category name cannot be empty", "error");
      return;
    }
    if (newName === editCatModal.oldName) {
      setEditCatModal(null);
      return;
    }
    setSubmitting(true);
    try {
      await api.updateCat(editCatModal.oldName, newName);
      setCategories((prev) =>
        prev
          .map((cat) =>
            cat.name === editCatModal.oldName
              ? {
                  name: newName,
                  entries: cat.entries.map((item) => ({
                    ...item,
                    category: newName,
                  })),
                }
              : cat
          )
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditCatModal(null);
      showSnackbar("Category renamed", "success");
    } catch (error) {
      showSnackbar(error.message || "Could not rename category", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    setSubmitting(true);
    try {
      await api.deleteCat(deleteCatTarget);
      setCategories((prev) =>
        prev.filter((cat) => cat.name !== deleteCatTarget)
      );
      setDeleteCatTarget(null);
      showSnackbar(`Deleted "${deleteCatTarget}" category`, "success");
    } catch (error) {
      showSnackbar(error.message || "Could not delete category", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryTotal = (entries) =>
    entries.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const grandTotal = categories.reduce(
    (sum, cat) => sum + getCategoryTotal(cat.entries),
    0
  );

  const filteredCategories = categories.filter((cat) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.entries.some((e) => (e.remark || "").toLowerCase().includes(q))
    );
  });

  const accentBg = isIncome ? "bg-md-income" : "bg-md-expense";
  const accentText = isIncome ? "text-md-income" : "text-md-expense";
  const accentOn = isIncome ? "text-md-on-income" : "text-md-on-expense";
  const accentContainer = isIncome
    ? "bg-md-income-container text-md-on-income-container"
    : "bg-md-expense-container text-md-on-expense-container";
  const accentBtn = `${accentBg} ${accentOn} hover:opacity-90`;

  return (
    <div className="space-y-6 animate-m3-fade-up">
      {/* Page Summary Banner */}
      <section className={`rounded-[28px] p-6 m3-elev-1 ${accentContainer}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accentBg} ${accentOn}`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                Today&apos;s {label} · {formatDisplayDate(getTodayDate(), { day: "numeric", month: "short" })}
              </p>
              <h1 className="text-3xl font-bold tabular-nums tracking-tight mt-0.5">
                {formatCurrency(grandTotal)}
              </h1>
            </div>
          </div>

          <div className="text-xs font-medium opacity-85 bg-white/25 dark:bg-black/20 rounded-full px-3.5 py-1.5 self-start sm:self-auto">
            {categories.length} {categories.length === 1 ? "category" : "categories"}
          </div>
        </div>
      </section>

      {/* Add Category & Search Bar */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <form
          onSubmit={handleAddCategory}
          className="md:col-span-2 flex gap-2 rounded-[20px] bg-md-surface-lowest border border-md-outline-variant/40 p-2 m3-elev-1"
        >
          <input
            type="text"
            placeholder={
              isIncome
                ? "New income category (e.g., Salary, Freelance)"
                : "New expense category (e.g., Food, Travel)"
            }
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 bg-transparent px-3 py-2 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/70 outline-none min-w-0"
          />
          <button
            type="submit"
            disabled={addingCat}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition shrink-0 disabled:opacity-60 ${accentBtn}`}
          >
            {addingCat ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FolderPlus size={16} />
            )}
            <span className="hidden sm:inline">Add Category</span>
            <span className="sm:hidden">Add</span>
          </button>
        </form>

        <div className="flex items-center gap-2 rounded-[20px] bg-md-surface-lowest border border-md-outline-variant/40 px-4 py-2 m3-elev-1">
          <Search size={17} className="text-md-on-surface-variant shrink-0" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent py-2 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/70 outline-none min-w-0"
          />
        </div>
      </section>

      {/* Category Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 rounded-[24px] bg-md-surface-container animate-pulse"
            />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <M3EmptyState
          icon={Icon}
          tone={isIncome ? "income" : "expense"}
          title={
            categories.length === 0
              ? `No ${type} categories yet`
              : "No matching categories"
          }
          description={
            categories.length === 0
              ? `Add your first ${type} category above to begin tracking today's cash flow.`
              : "Try clearing your search filter."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((category) => {
            const total = getCategoryTotal(category.entries);
            const catMenuKey = `cat-${category.name}`;
            return (
              <article
                key={category.name}
                className="rounded-[24px] bg-md-surface-lowest border border-md-outline-variant/40 p-5 m3-elev-1 flex flex-col gap-3"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-md-on-surface truncate">
                      {category.name}
                    </h2>
                    <p className="text-xs text-md-on-surface-variant">
                      {category.entries.length}{" "}
                      {category.entries.length === 1 ? "entry" : "entries"} today
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-lg font-bold tabular-nums ${accentText}`}>
                      {formatCurrency(total)}
                    </span>

                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((cur) =>
                            cur === catMenuKey ? null : catMenuKey
                          );
                        }}
                        aria-label={`Options for ${category.name}`}
                        className="p-1.5 rounded-full text-md-on-surface-variant hover:bg-md-surface-container transition"
                      >
                        <MoreVertical size={18} />
                      </button>

                      {openMenuId === catMenuKey && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 mt-1 w-40 rounded-[16px] bg-md-surface-container border border-md-outline-variant/40 m3-elev-2 py-1.5 z-30 animate-m3-scale-in"
                        >
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              setEditCatModal({ oldName: category.name });
                              setEditCatName(category.name);
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-md-on-surface hover:bg-md-surface-high transition"
                          >
                            <Pencil size={15} />
                            Rename
                          </button>
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeleteCatTarget(category.name);
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-md-expense hover:bg-md-expense-container/50 transition"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Entries List */}
                <div className="flex-1">
                  {category.entries.length === 0 ? (
                    <p className="text-xs italic text-md-on-surface-variant/80 py-3 px-3 rounded-xl bg-md-surface-low">
                      No {type} logged in this category today.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {category.entries.map((entry, idx) => {
                        const entryMenuKey = `entry-${category.name}-${entry.timestamp}-${idx}`;
                        return (
                          <li
                            key={`${entry.timestamp}-${idx}`}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-md-surface-low hover:bg-md-surface-container transition"
                          >
                            <span className="text-sm text-md-on-surface truncate">
                              {entry.remark || "No remark"}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className={`text-sm font-semibold tabular-nums ${accentText}`}
                              >
                                {formatCurrency(entry.amount)}
                              </span>
                              <div className="relative">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId((cur) =>
                                      cur === entryMenuKey ? null : entryMenuKey
                                    );
                                  }}
                                  aria-label="Entry options"
                                  className="p-1 rounded-full text-md-on-surface-variant hover:bg-md-surface-high transition"
                                >
                                  <MoreVertical size={15} />
                                </button>
                                {openMenuId === entryMenuKey && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute right-0 mt-1 w-32 rounded-[14px] bg-md-surface-container border border-md-outline-variant/40 m3-elev-2 py-1 z-30 animate-m3-scale-in"
                                  >
                                    <button
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setEntryModal({
                                          mode: "edit",
                                          categoryName: category.name,
                                          entry,
                                        });
                                        setEntryForm({
                                          amount: String(entry.amount),
                                          remark: entry.remark || "",
                                        });
                                      }}
                                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-md-on-surface hover:bg-md-surface-high transition"
                                    >
                                      <Pencil size={13} />
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setDeleteEntryTarget({
                                          categoryName: category.name,
                                          entry,
                                        });
                                      }}
                                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-md-expense hover:bg-md-expense-container/50 transition"
                                    >
                                      <Trash2 size={13} />
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Add Entry Action */}
                <button
                  onClick={() => {
                    setEntryModal({
                      mode: "add",
                      categoryName: category.name,
                    });
                    setEntryForm({ amount: "", remark: "" });
                  }}
                  className={`mt-1 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-semibold transition border border-md-outline-variant/40 hover:border-transparent ${
                    isIncome
                      ? "text-md-income hover:bg-md-income-container/60"
                      : "text-md-expense hover:bg-md-expense-container/60"
                  }`}
                >
                  <Plus size={16} />
                  Add {label}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Entry Dialog */}
      <M3Dialog
        open={Boolean(entryModal)}
        onClose={() => !submitting && setEntryModal(null)}
        title={
          entryModal?.mode === "edit"
            ? `Edit ${label}`
            : `Add ${label}`
        }
        subtitle={entryModal?.categoryName}
        icon={Icon}
        iconTone={isIncome ? "income" : "expense"}
        actions={
          <>
            <button
              onClick={() => setEntryModal(null)}
              disabled={submitting}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEntry}
              disabled={submitting}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition flex items-center gap-2 disabled:opacity-60 ${accentBtn}`}
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {entryModal?.mode === "edit" ? "Update" : "Save"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEntry} className="space-y-4 py-1">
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
                autoFocus
                value={entryForm.amount}
                onChange={(e) =>
                  setEntryForm((prev) => ({ ...prev, amount: e.target.value }))
                }
                className="w-full py-3 bg-transparent text-xl font-semibold tabular-nums text-md-on-surface outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
              Remark (optional)
            </label>
            <input
              type="text"
              placeholder={
                isIncome ? "E.g., Monthly salary" : "E.g., Groceries, Lunch"
              }
              value={entryForm.remark}
              onChange={(e) =>
                setEntryForm((prev) => ({ ...prev, remark: e.target.value }))
              }
              className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus-within:ring-2 focus:ring-md-primary/20 transition"
            />
          </div>
        </form>
      </M3Dialog>

      {/* Rename Category Dialog */}
      <M3Dialog
        open={Boolean(editCatModal)}
        onClose={() => !submitting && setEditCatModal(null)}
        title="Rename Category"
        subtitle={`Currently "${editCatModal?.oldName}"`}
        icon={Pencil}
        iconTone="primary"
        actions={
          <>
            <button
              onClick={() => setEditCatModal(null)}
              disabled={submitting}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleRenameCategory}
              disabled={submitting}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-primary text-md-on-primary hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              Rename
            </button>
          </>
        }
      >
        <form onSubmit={handleRenameCategory} className="py-1">
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            New category name
          </label>
          <input
            type="text"
            autoFocus
            value={editCatName}
            onChange={(e) => setEditCatName(e.target.value)}
            className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />
        </form>
      </M3Dialog>

      {/* Delete Entry Confirmation */}
      <M3Dialog
        open={Boolean(deleteEntryTarget)}
        onClose={() => !submitting && setDeleteEntryTarget(null)}
        title={`Delete ${label} Entry?`}
        icon={Trash2}
        iconTone="expense"
        maxWidth="max-w-sm"
        actions={
          <>
            <button
              onClick={() => setDeleteEntryTarget(null)}
              disabled={submitting}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDeleteEntry}
              disabled={submitting}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-expense text-md-on-expense hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-md-on-surface-variant">
          Remove{" "}
          <span className="font-semibold text-md-on-surface">
            {formatCurrency(deleteEntryTarget?.entry?.amount || 0)}
          </span>
          {deleteEntryTarget?.entry?.remark
            ? ` (${deleteEntryTarget.entry.remark})`
            : ""}
          ? This action cannot be undone.
        </p>
      </M3Dialog>

      {/* Delete Category Confirmation */}
      <M3Dialog
        open={Boolean(deleteCatTarget)}
        onClose={() => !submitting && setDeleteCatTarget(null)}
        title="Delete Category?"
        icon={Trash2}
        iconTone="expense"
        maxWidth="max-w-sm"
        actions={
          <>
            <button
              onClick={() => setDeleteCatTarget(null)}
              disabled={submitting}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDeleteCategory}
              disabled={submitting}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-expense text-md-on-expense hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              Delete All
            </button>
          </>
        }
      >
        <p className="text-sm text-md-on-surface-variant">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-md-on-surface">
            &ldquo;{deleteCatTarget}&rdquo;
          </span>
          ? This will also remove all {type} records saved under this category
          across your history.
        </p>
      </M3Dialog>
    </div>
  );
}
