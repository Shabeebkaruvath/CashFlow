import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const SnackbarContext = createContext();

export function SnackbarProvider({ children }) {
  const [snack, setSnack] = useState(null);
  const timerRef = useRef(null);

  const dismiss = useCallback(() => {
    setSnack(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showSnackbar = useCallback(
    (message, type = "info", action = null, duration = 3500) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setSnack({ message, type, action, id: Date.now() });
      if (duration > 0) {
        timerRef.current = setTimeout(() => setSnack(null), duration);
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const Icon =
    snack?.type === "success"
      ? CheckCircle2
      : snack?.type === "error"
      ? AlertCircle
      : Info;

  return (
    <SnackbarContext.Provider value={{ showSnackbar, dismiss }}>
      {children}
      {snack && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-md pointer-events-none"
        >
          <div className="pointer-events-auto animate-m3-fade-up flex items-center gap-3 rounded-[12px] bg-md-inverse-surface text-md-inverse-on-surface px-4 py-3 m3-elev-3">
            <Icon
              size={18}
              className={
                snack.type === "success"
                  ? "text-[#6dd58c] shrink-0"
                  : snack.type === "error"
                  ? "text-[#f2b8b5] shrink-0"
                  : "text-md-inverse-primary shrink-0"
              }
            />
            <span className="text-sm flex-1 leading-snug">{snack.message}</span>
            {snack.action && (
              <button
                onClick={() => {
                  snack.action.onClick();
                  dismiss();
                }}
                className="text-sm font-medium text-md-inverse-primary hover:opacity-80 px-2 py-1 rounded-full shrink-0"
              >
                {snack.action.label}
              </button>
            )}
            <button
              onClick={dismiss}
              aria-label="Dismiss notification"
              className="p-1 rounded-full hover:bg-white/10 transition shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  return useContext(SnackbarContext);
}
