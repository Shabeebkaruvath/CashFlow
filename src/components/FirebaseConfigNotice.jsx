import { useState } from "react";
import { Check, Copy, KeyRound, RotateCcw } from "lucide-react";
import BrandMark from "./BrandMark";
import {
  firebaseInitError,
  missingFirebaseVars,
} from "../firebase/firebase";

const ENV_TEMPLATE = `VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id`;

export default function FirebaseConfigNotice() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-md-surface text-md-on-surface px-4 py-8">
      <div className="w-full max-w-xl rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 p-6 sm:p-8 m3-elev-2 space-y-5">
        <div className="flex items-center gap-3">
          <BrandMark size={40} />
          <div>
            <h1 className="text-xl font-bold text-md-on-surface">
              CashFlow Setup Needed
            </h1>
            <p className="text-xs text-md-on-surface-variant">
              Firebase configuration is missing or invalid
            </p>
          </div>
        </div>

        <div className="rounded-[20px] bg-md-warning-container text-md-on-warning-container p-4 flex items-start gap-3">
          <KeyRound size={20} className="shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold">
              {firebaseInitError
                ? "Firebase failed to initialize"
                : "Missing environment variables"}
            </p>
            {missingFirebaseVars.length > 0 && (
              <p className="text-xs opacity-90 font-mono break-all">
                {missingFirebaseVars.join(", ")}
              </p>
            )}
            {firebaseInitError && (
              <p className="text-xs opacity-90">
                {firebaseInitError.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2 text-sm text-md-on-surface-variant">
          <p>
            Create a <code className="px-1.5 py-0.5 rounded bg-md-surface-container text-md-on-surface font-mono text-xs">.env</code>{" "}
            file in the project root with your Firebase project keys, then
            restart <code className="px-1.5 py-0.5 rounded bg-md-surface-container text-md-on-surface font-mono text-xs">yarn dev</code>:
          </p>
        </div>

        <div className="relative rounded-[16px] bg-md-surface-low border border-md-outline-variant/50 p-4">
          <button
            onClick={handleCopy}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-md-primary-container text-md-on-primary-container text-xs font-semibold hover:brightness-95 transition"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </button>
          <pre className="text-xs font-mono text-md-on-surface overflow-x-auto pr-20 leading-relaxed">
            {ENV_TEMPLATE}
          </pre>
        </div>

        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-md-on-surface-variant">
            On Vercel, add these under Project Settings → Environment Variables.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition shrink-0 ml-3"
          >
            <RotateCcw size={15} />
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}
