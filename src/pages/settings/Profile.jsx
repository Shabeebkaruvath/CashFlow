import { useState } from "react";
import { updateProfile } from "firebase/auth";
import { Clock, Loader2, Mail, Pencil, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { auth } from "../../firebase/firebase";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import M3Dialog from "../../components/ui/M3Dialog";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function UserProfile() {
  const { user, refreshUser } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [editOpen, setEditOpen] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [saving, setSaving] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return "Not available";
    try {
      return new Date(dateString).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "Not available";
    }
  };

  const handleSaveName = async (e) => {
    e?.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) {
      showSnackbar("Display name cannot be empty", "error");
      return;
    }
    setSaving(true);
    try {
      await updateProfile(auth.currentUser, { displayName: trimmed });
      refreshUser();
      setEditOpen(false);
      showSnackbar("Profile updated", "success");
    } catch (error) {
      showSnackbar(error.message || "Could not update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.displayName
    ? user.displayName.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : "U";

  return (
    <div className="max-w-2xl mx-auto animate-m3-fade-up">
      <SettingsPageHeader title="Profile" subtitle="Your account details" />

      <div className="rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1">
        {/* Hero */}
        <div className="bg-md-primary-container/50 px-6 py-8 flex flex-col items-center text-center border-b border-md-outline-variant/30">
          <div className="w-20 h-20 rounded-full bg-md-primary text-md-on-primary flex items-center justify-center text-3xl font-bold mb-3 m3-elev-1">
            {initials}
          </div>
          <h2 className="text-xl font-bold text-md-on-surface">
            {user?.displayName || "CashFlow User"}
          </h2>
          <p className="text-sm text-md-on-surface-variant mt-0.5">
            {user?.email || "No email provided"}
          </p>
          <button
            onClick={() => {
              setDisplayName(user?.displayName || "");
              setEditOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition"
          >
            <Pencil size={15} />
            Edit Name
          </button>
        </div>

        {/* Details */}
        <div className="divide-y divide-md-outline-variant/30">
          {[
            {
              icon: User,
              label: "Display name",
              value: user?.displayName || "Not set",
            },
            {
              icon: Mail,
              label: "Email address",
              value: user?.email || "Not provided",
            },
            {
              icon: ShieldCheck,
              label: "Verification",
              value: user?.emailVerified ? "Verified email" : "Standard account",
            },
            {
              icon: Clock,
              label: "Last sign-in",
              value: formatDate(user?.metadata?.lastSignInTime),
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 px-6 py-4">
              <div className="w-10 h-10 rounded-2xl bg-md-surface-container text-md-on-surface-variant flex items-center justify-center shrink-0">
                <item.icon size={19} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-md-on-surface-variant">
                  {item.label}
                </p>
                <p className="text-sm font-semibold text-md-on-surface truncate">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <M3Dialog
        open={editOpen}
        onClose={() => !saving && setEditOpen(false)}
        title="Edit Display Name"
        icon={Pencil}
        actions={
          <>
            <button
              onClick={() => setEditOpen(false)}
              disabled={saving}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-md-primary hover:bg-md-primary-container/50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveName}
              disabled={saving}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-md-primary text-md-on-primary hover:opacity-90 transition flex items-center gap-2 disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveName} className="py-1">
          <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
            Full name
          </label>
          <input
            type="text"
            autoFocus
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-2.5 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
          />
        </form>
      </M3Dialog>
    </div>
  );
}
