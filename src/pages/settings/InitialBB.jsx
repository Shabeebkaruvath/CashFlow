import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Landmark, Loader2, Save } from "lucide-react";
import { auth, db } from "../../firebase/firebase";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function InitialBankBalance() {
  const [initialBalance, setInitialBalance] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchInitialBalance = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const bankRef = doc(db, "users", user.uid, "settings", "bank");
        const bankSnap = await getDoc(bankRef);
        if (bankSnap.exists()) {
          const val = bankSnap.data().initialBalance;
          setInitialBalance(val !== undefined && val !== null ? String(val) : "");
        }
      } catch (error) {
        console.error("Error fetching initial balance:", error);
        showSnackbar("Could not load initial balance", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchInitialBalance();
  }, [showSnackbar]);

  const saveInitialBalance = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      showSnackbar("Please sign in to save settings", "error");
      return;
    }

    const numeric = Number(initialBalance);
    if (!Number.isFinite(numeric)) {
      showSnackbar("Please enter a valid number", "error");
      return;
    }

    setSaving(true);
    try {
      const bankRef = doc(db, "users", user.uid, "settings", "bank");
      await setDoc(bankRef, { initialBalance: numeric }, { merge: true });
      showSnackbar("Initial balance saved!", "success");
    } catch (error) {
      console.error("Failed to save balance:", error);
      showSnackbar("Failed to save balance", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto animate-m3-fade-up">
      <SettingsPageHeader
        title="Initial Balance"
        subtitle="Used as the starting point for your total balance"
      />

      <div className="rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1">
        <div className="px-6 py-5 bg-md-primary-container/40 border-b border-md-outline-variant/30 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
            <Landmark size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-md-on-surface">
              Starting Bank Balance
            </h2>
            <p className="text-xs text-md-on-surface-variant">
              Total balance = Initial + All Income − All Expenses
            </p>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 size={24} className="animate-spin text-md-primary" />
              <span className="text-sm text-md-on-surface-variant">
                Loading balance...
              </span>
            </div>
          ) : (
            <form onSubmit={saveInitialBalance} className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-md-on-surface-variant mb-2">
                  Initial Amount (₹)
                </label>
                <div className="flex items-center rounded-[16px] border border-md-outline-variant bg-md-surface-low px-4 focus-within:border-md-primary focus-within:ring-2 focus-within:ring-md-primary/20 transition">
                  <span className="text-xl font-semibold text-md-on-surface-variant mr-2">
                    ₹
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(e.target.value)}
                    placeholder="0.00"
                    className="w-full py-3.5 bg-transparent text-2xl font-bold tabular-nums text-md-on-surface outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/settings")}
                  className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save Balance
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
