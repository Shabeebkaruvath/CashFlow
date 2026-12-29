import { useState } from "react";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { Loader2, LogOut } from "lucide-react";
import { auth } from "../../firebase/firebase";
import M3Dialog from "../../components/ui/M3Dialog";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function LogoutConfirm({ onCancel }) {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut(auth);
      showSnackbar("Signed out successfully", "info");
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      showSnackbar("Could not sign out. Please try again.", "error");
      setSigningOut(false);
    }
  };

  return (
    <M3Dialog
      open={true}
      onClose={signingOut ? undefined : onCancel}
      title="Sign out of CashFlow?"
      icon={LogOut}
      iconTone="expense"
      maxWidth="max-w-sm"
      actions={
        <>
          <button
            onClick={onCancel}
            disabled={signingOut}
            className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleLogout}
            disabled={signingOut}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-expense text-md-on-expense hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
          >
            {signingOut && <Loader2 size={15} className="animate-spin" />}
            Sign out
          </button>
        </>
      }
    >
      <p className="text-sm text-md-on-surface-variant">
        Your financial records remain safely synced in your account and will be
        available next time you sign in.
      </p>
    </M3Dialog>
  );
}
