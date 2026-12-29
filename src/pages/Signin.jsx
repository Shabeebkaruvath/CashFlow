import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from "firebase/auth";
import { Eye, EyeOff, Loader2, Moon, Sun } from "lucide-react";
import { auth } from "../firebase/firebase";
import BrandMark from "../components/BrandMark";
import { useTheme } from "../context/ThemeContext";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, { displayName: name.trim() });
      navigate("/");
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setSubmitting(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate("/");
    } catch (err) {
      if (
        err.code === "auth/popup-blocked" ||
        err.code === "auth/popup-closed-by-user"
      ) {
        try {
          sessionStorage.setItem("authRedirectAttempt", "true");
          await signInWithRedirect(auth, provider);
          return;
        } catch {
          setError("Google sign-up failed. Please try another browser.");
        }
      } else {
        setError(err.message || "Google sign-up failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-md-surface px-4 py-8 relative">
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="absolute top-5 right-5 p-2.5 rounded-full bg-md-surface-container text-md-on-surface-variant hover:bg-md-surface-high transition"
      >
        {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
      </button>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-[32px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-2 animate-m3-scale-in">
        {/* Brand Side Panel */}
        <div className="hidden md:flex flex-col justify-between bg-md-primary text-md-on-primary p-10 relative overflow-hidden">
          <div className="absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-white/10" />
          <div className="flex items-center gap-3 relative">
            <BrandMark size={40} className="ring-2 ring-white/25 rounded-2xl" />
            <span className="text-xl font-bold tracking-tight">CashFlow</span>
          </div>
          <div className="relative space-y-3">
            <h2 className="text-3xl font-bold leading-tight">
              Start building better money habits today.
            </h2>
            <p className="text-sm opacity-85 leading-relaxed">
              Your personal cloud-synced cash flow ledger with instant offline
              support and clean Material 3 design.
            </p>
          </div>
          <p className="text-xs opacity-70 relative">
            Secure authentication powered by Firebase
          </p>
        </div>

        {/* Form Side */}
        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden flex items-center gap-2.5 mb-6">
            <BrandMark size={36} />
            <span className="text-xl font-bold text-md-on-surface">
              CashFlow
            </span>
          </div>

          <h1 className="text-2xl font-bold text-md-on-surface">
            Create account
          </h1>
          <p className="text-sm text-md-on-surface-variant mt-1 mb-6">
            Set up CashFlow in seconds.
          </p>

          {error && (
            <div className="mb-4 rounded-[14px] bg-md-expense-container text-md-on-expense-container px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                placeholder="Your name"
                className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-3 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-3 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-3 pr-11 text-sm text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-md-on-surface-variant hover:text-md-on-surface"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-92 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 size={17} className="animate-spin" />}
              Create account
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-md-outline-variant/50" />
            <span className="text-xs font-medium text-md-on-surface-variant">
              OR
            </span>
            <div className="h-px flex-1 bg-md-outline-variant/50" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={submitting}
            className="w-full h-12 rounded-full border border-md-outline-variant bg-md-surface-low hover:bg-md-surface-container text-md-on-surface text-sm font-semibold transition flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            <GoogleIcon />
            Sign up with Google
          </button>

          <p className="text-sm text-center text-md-on-surface-variant mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-md-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
