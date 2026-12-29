import { auth, db } from "../firebase/firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  collection,
  getDocs,
  query,
  where,
  addDoc,
  writeBatch,
} from "firebase/firestore";

export const getTodayDate = () => new Date().toISOString().split("T")[0];

export const formatCurrency = (amount) => {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
};

export const formatCompactCurrency = (amount) => {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Math.abs(safe) >= 1000 ? 0 : 2,
  }).format(safe);
};

/**
 * Parse YYYY-MM-DD safely in local time so dates never shift due to UTC offset.
 */
export const parseLocalDate = (dateString) => {
  if (!dateString) return null;
  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

export const formatDisplayDate = (
  dateString,
  options = { weekday: "short", day: "numeric", month: "short", year: "numeric" }
) => {
  const date = parseLocalDate(dateString);
  if (!date) return dateString || "";
  return date.toLocaleDateString("en-IN", options);
};

const remarksMatch = (remark1, remark2) => {
  const r1 = remark1 === undefined || remark1 === null ? "" : String(remark1);
  const r2 = remark2 === undefined || remark2 === null ? "" : String(remark2);
  return r1 === r2;
};

const ensureCategoryExists = async (type, category) => {
  const user = auth.currentUser;
  if (!user || !category?.trim()) return;

  const trimmed = category.trim();
  const categoriesRef = collection(db, "users", user.uid, `${type}Categories`);
  const q = query(categoriesRef, where("name", "==", trimmed));
  const querySnap = await getDocs(q);

  if (querySnap.empty) {
    await addDoc(categoriesRef, {
      name: trimmed,
      createdAt: new Date().toISOString(),
    });
  }
};

const addEntry = async (type, amount, category, remark = "", date = getTodayDate()) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Please enter a valid positive amount");
  }

  const trimmedCategory = category?.trim();
  if (!trimmedCategory) {
    throw new Error("Category is required");
  }

  const ref = doc(db, "users", user.uid, "records", date);
  const totalField = type === "income" ? "totalIncome" : "totalExpense";

  const newItem = {
    amount: numericAmount,
    category: trimmedCategory,
    remark: remark === undefined || remark === null ? "" : String(remark).trim(),
    timestamp: Date.now(),
  };

  await ensureCategoryExists(type, trimmedCategory);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const currentTotal = Number(snap.data()[totalField]) || 0;
    await updateDoc(ref, {
      [type]: arrayUnion(newItem),
      [totalField]: currentTotal + numericAmount,
    });
  } else {
    await setDoc(ref, {
      income: type === "income" ? [newItem] : [],
      expense: type === "expense" ? [newItem] : [],
      totalIncome: type === "income" ? numericAmount : 0,
      totalExpense: type === "expense" ? numericAmount : 0,
    });
  }

  return newItem;
};

const deleteEntry = async (type, entryToDelete, date = getTodayDate()) => {
  const user = auth.currentUser;
  if (!user) return false;

  const ref = doc(db, "users", user.uid, "records", date);
  const totalField = type === "income" ? "totalIncome" : "totalExpense";

  const snap = await getDoc(ref);
  if (!snap.exists()) return false;

  const data = snap.data();
  const currentEntries = data[type] || [];

  const targetAmount = Number(entryToDelete.amount);
  const targetTimestamp = Number(entryToDelete.timestamp);

  const indexToDelete = currentEntries.findIndex(
    (item) =>
      Number(item.amount) === targetAmount &&
      item.category === entryToDelete.category &&
      remarksMatch(item.remark, entryToDelete.remark) &&
      Number(item.timestamp) === targetTimestamp
  );

  if (indexToDelete === -1) return false;

  const updatedEntries = [
    ...currentEntries.slice(0, indexToDelete),
    ...currentEntries.slice(indexToDelete + 1),
  ];

  const newTotal = updatedEntries.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  await updateDoc(ref, {
    [type]: updatedEntries,
    [totalField]: newTotal,
  });

  return true;
};

const updateEntry = async (
  type,
  originalEntry,
  updatedData,
  date = getTodayDate()
) => {
  const user = auth.currentUser;
  if (!user) return false;

  const ref = doc(db, "users", user.uid, "records", date);
  const totalField = type === "income" ? "totalIncome" : "totalExpense";

  const snap = await getDoc(ref);
  if (!snap.exists()) return false;

  const data = snap.data();
  const currentEntries = data[type] || [];

  const originalAmount = Number(originalEntry.amount);
  const originalTimestamp = Number(originalEntry.timestamp);

  const indexToUpdate = currentEntries.findIndex(
    (item) =>
      Number(item.amount) === originalAmount &&
      item.category === originalEntry.category &&
      remarksMatch(item.remark, originalEntry.remark) &&
      Number(item.timestamp) === originalTimestamp
  );

  if (indexToUpdate === -1) return false;

  const updatedEntries = [...currentEntries];
  const sanitized = { ...updatedData };
  if (Object.prototype.hasOwnProperty.call(sanitized, "remark")) {
    sanitized.remark =
      sanitized.remark === undefined || sanitized.remark === null
        ? ""
        : String(sanitized.remark).trim();
  }
  if (Object.prototype.hasOwnProperty.call(sanitized, "amount")) {
    sanitized.amount = Number(sanitized.amount);
  }

  updatedEntries[indexToUpdate] = {
    ...currentEntries[indexToUpdate],
    ...sanitized,
  };

  if (updatedData.category && updatedData.category !== originalEntry.category) {
    await ensureCategoryExists(type, updatedData.category);
  }

  const newTotal = updatedEntries.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  await updateDoc(ref, {
    [type]: updatedEntries,
    [totalField]: newTotal,
  });

  return true;
};

const addIncome = (amount, category, remark, date = getTodayDate()) =>
  addEntry("income", amount, category, remark, date);

const addExpense = (amount, category, remark, date = getTodayDate()) =>
  addEntry("expense", amount, category, remark, date);

const deleteIncome = (incomeToDelete, date = getTodayDate()) =>
  deleteEntry("income", incomeToDelete, date);

const deleteExpense = (expenseToDelete, date = getTodayDate()) =>
  deleteEntry("expense", expenseToDelete, date);

const updateIncome = (originalIncome, updatedIncomeData, date = getTodayDate()) =>
  updateEntry("income", originalIncome, updatedIncomeData, date);

const updateExpense = (originalExpense, updatedExpenseData, date = getTodayDate()) =>
  updateEntry("expense", originalExpense, updatedExpenseData, date);

const getEntriesByDateGrouped = async (type, date = getTodayDate()) => {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = doc(db, "users", user.uid, "records", date);
  const snap = await getDoc(ref);
  if (!snap.exists()) return [];

  const list = snap.data()[type] || [];
  const categorized = {};

  list.forEach((item) => {
    const key = item.category || "Uncategorized";
    if (!categorized[key]) categorized[key] = [];
    categorized[key].push({
      amount: Number(item.amount) || 0,
      remark: item.remark === undefined || item.remark === null ? "" : item.remark,
      timestamp: item.timestamp,
      category: key,
    });
  });

  const prop = type === "income" ? "incomes" : "expenses";
  return Object.entries(categorized).map(([name, entries]) => ({
    name,
    [prop]: entries,
  }));
};

const getTodayIncomes = () => getEntriesByDateGrouped("income", getTodayDate());
const getTodayExpenses = () => getEntriesByDateGrouped("expense", getTodayDate());

const getCategories = async (type) => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const categoriesRef = collection(db, "users", user.uid, `${type}Categories`);
    const querySnap = await getDocs(categoriesRef);
    return querySnap.docs
      .map((d) => d.data().name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  } catch (error) {
    console.error(`Error fetching ${type} categories:`, error);
    return [];
  }
};

const getIncomeCategories = () => getCategories("income");
const getExpenseCategories = () => getCategories("expense");

const addCategory = async (type, categoryName) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const trimmed = categoryName?.trim();
  if (!trimmed) throw new Error("Category name cannot be empty");

  const existing = await getCategories(type);
  if (existing.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("Category already exists");
  }

  const categoryRef = collection(db, "users", user.uid, `${type}Categories`);
  await addDoc(categoryRef, {
    name: trimmed,
    createdAt: new Date().toISOString(),
  });
  return trimmed;
};

const addIncomeCategory = (name) => addCategory("income", name);
const addExpenseCategory = (name) => addCategory("expense", name);

const deleteCategoryInternal = async (type, categoryName) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const userId = user.uid;
  const batch = writeBatch(db);
  const totalField = type === "income" ? "totalIncome" : "totalExpense";

  const categoriesRef = collection(db, "users", userId, `${type}Categories`);
  const categoryQuery = query(categoriesRef, where("name", "==", categoryName));
  const categorySnapshot = await getDocs(categoryQuery);

  if (categorySnapshot.empty) {
    throw new Error(`Category "${categoryName}" not found`);
  }

  categorySnapshot.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  // Correctly update all records inside users/{uid}/records for both income & expense
  const recordsRef = collection(db, "users", userId, "records");
  const recordsSnapshot = await getDocs(recordsRef);

  recordsSnapshot.forEach((recordDoc) => {
    const recordData = recordDoc.data();
    const entries = recordData[type];
    if (Array.isArray(entries)) {
      const filtered = entries.filter((item) => item.category !== categoryName);
      if (filtered.length !== entries.length) {
        const newTotal = filtered.reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        );
        batch.update(recordDoc.ref, {
          [type]: filtered,
          [totalField]: newTotal,
        });
      }
    }
  });

  await batch.commit();
  return true;
};

const updateCategoryInternal = async (type, oldCategoryName, newCategoryName) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const newTrimmed = newCategoryName?.trim();
  if (!oldCategoryName || !newTrimmed || oldCategoryName === newTrimmed) {
    throw new Error("Invalid category name");
  }

  const userId = user.uid;
  const existing = await getCategories(type);
  if (
    existing.some(
      (c) =>
        c.toLowerCase() === newTrimmed.toLowerCase() && c !== oldCategoryName
    )
  ) {
    throw new Error(`Category "${newTrimmed}" already exists`);
  }

  const batch = writeBatch(db);
  const categoriesRef = collection(db, "users", userId, `${type}Categories`);
  const q = query(categoriesRef, where("name", "==", oldCategoryName));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error(`Category "${oldCategoryName}" not found`);
  }

  snapshot.forEach((docSnap) => {
    batch.update(docSnap.ref, { name: newTrimmed });
  });

  // Correctly rename category across all records inside users/{uid}/records
  const recordsRef = collection(db, "users", userId, "records");
  const recordsSnapshot = await getDocs(recordsRef);

  recordsSnapshot.forEach((recordDoc) => {
    const recordData = recordDoc.data();
    const entries = recordData[type];
    if (Array.isArray(entries)) {
      let changed = false;
      const updated = entries.map((item) => {
        if (item.category === oldCategoryName) {
          changed = true;
          return { ...item, category: newTrimmed };
        }
        return item;
      });
      if (changed) {
        batch.update(recordDoc.ref, { [type]: updated });
      }
    }
  });

  await batch.commit();
  return true;
};

export const deleteIncomeCategory = (categoryName) =>
  deleteCategoryInternal("income", categoryName);

export const updateIncomeCategory = (oldName, newName) =>
  updateCategoryInternal("income", oldName, newName);

export const deleteExpenseCategory = (categoryName) =>
  deleteCategoryInternal("expense", categoryName);

export const updateExpenseCategory = (oldName, newName) =>
  updateCategoryInternal("expense", oldName, newName);

/**
 * Fetches rich dashboard summary data in a single Firestore pass.
 */
export const getDashboardSummary = async () => {
  const user = auth.currentUser;
  if (!user) return null;

  const today = getTodayDate();
  const currentMonth = today.slice(0, 7);

  // Build last 7 days list
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7Days.push(d.toISOString().split("T")[0]);
  }

  const recordsRef = collection(db, "users", user.uid, "records");
  const bankRef = doc(db, "users", user.uid, "settings", "bank");

  const [snapshot, bankSnap] = await Promise.all([
    getDocs(recordsRef),
    getDoc(bankRef),
  ]);

  let totalIncomeAll = 0;
  let totalExpenseAll = 0;
  let todayIncome = 0;
  let todayExpense = 0;
  let monthIncome = 0;
  let monthExpense = 0;

  const byDateMap = {};
  const recentTransactions = [];

  snapshot.forEach((recordDoc) => {
    const date = recordDoc.id;
    const data = recordDoc.data();
    const inc = Number(data.totalIncome) || 0;
    const exp = Number(data.totalExpense) || 0;

    totalIncomeAll += inc;
    totalExpenseAll += exp;
    byDateMap[date] = { income: inc, expense: exp };

    if (date === today) {
      todayIncome = inc;
      todayExpense = exp;
    }

    if (date.startsWith(currentMonth)) {
      monthIncome += inc;
      monthExpense += exp;
    }

    if (Array.isArray(data.income)) {
      data.income.forEach((item) => {
        recentTransactions.push({
          ...item,
          type: "income",
          date,
          amount: Number(item.amount) || 0,
        });
      });
    }
    if (Array.isArray(data.expense)) {
      data.expense.forEach((item) => {
        recentTransactions.push({
          ...item,
          type: "expense",
          date,
          amount: Number(item.amount) || 0,
        });
      });
    }
  });

  recentTransactions.sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0);
  });

  const initialBalance = bankSnap.exists()
    ? Number(bankSnap.data().initialBalance) || 0
    : 0;

  const trend = last7Days.map((date) => {
    const parsed = parseLocalDate(date);
    const label = parsed
      ? parsed.toLocaleDateString("en-IN", { weekday: "short" })
      : date.slice(5);
    return {
      date,
      label,
      income: byDateMap[date]?.income || 0,
      expense: byDateMap[date]?.expense || 0,
    };
  });

  return {
    todayIncome,
    todayExpense,
    monthIncome,
    monthExpense,
    initialBalance,
    bankBalance: initialBalance + totalIncomeAll - totalExpenseAll,
    trend,
    recentTransactions: recentTransactions.slice(0, 6),
    totalRecordsCount: snapshot.size,
  };
};

export {
  addIncome,
  addExpense,
  deleteIncome,
  deleteExpense,
  updateIncome,
  updateExpense,
  getTodayIncomes,
  getTodayExpenses,
  addIncomeCategory,
  addExpenseCategory,
  getIncomeCategories,
  getExpenseCategories,
  ensureCategoryExists,
};
