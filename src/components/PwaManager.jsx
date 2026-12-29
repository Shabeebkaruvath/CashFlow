import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Download, RefreshCw, WifiOff, X } from "lucide-react";

const PwaContext = createContext();

export function PwaProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);

  const isIos =
    typeof navigator !== "undefined" &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      if (registration) {
        // Periodically check for updates every hour
        setInterval(() => {
          registration.update().catch(() => {});
        }, 60 * 60 * 1000);
      }
    },
    onRegisterError(error) {
      console.error("SW registration error:", error);
    },
  });

  useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    setIsInstalled(standalone);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const canInstall = !isInstalled && Boolean(deferredPrompt);

  return (
    <PwaContext.Provider
      value={{
        canInstall,
        isInstalled,
        isIos,
        isOnline,
        offlineReady,
        needRefresh,
        promptInstall,
        updateServiceWorker,
      }}
    >
      {children}

      {/* Offline Status Pill */}
      {!isOnline && (
        <div
          role="status"
          className="fixed top-16 md:top-4 left-1/2 -translate-x-1/2 z-[80] animate-m3-fade-up"
        >
          <div className="flex items-center gap-2 rounded-full bg-md-warning-container text-md-on-warning-container px-4 py-1.5 text-xs font-semibold m3-elev-2">
            <WifiOff size={14} />
            <span>Offline mode — changes will sync when online</span>
          </div>
        </div>
      )}

      {/* Service Worker Update Prompt */}
      {needRefresh && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-[95] animate-m3-fade-up">
          <div className="flex items-center gap-3 rounded-[20px] bg-md-inverse-surface text-md-inverse-on-surface p-4 m3-elev-3">
            <div className="w-9 h-9 rounded-full bg-md-inverse-primary/20 flex items-center justify-center shrink-0">
              <RefreshCw size={18} className="text-md-inverse-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Update available</p>
              <p className="text-xs opacity-80">
                Refresh to get the latest CashFlow features.
              </p>
            </div>
            <button
              onClick={() => updateServiceWorker(true)}
              className="px-3.5 py-1.5 rounded-full bg-md-inverse-primary text-[#062e6f] text-xs font-semibold hover:opacity-90 transition shrink-0"
            >
              Update
            </button>
            <button
              onClick={() => setNeedRefresh(false)}
              aria-label="Dismiss update"
              className="p-1 rounded-full hover:bg-white/10 transition shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Offline Ready Hint (briefly shown once cached) */}
      {offlineReady && !needRefresh && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-80 z-[85] animate-m3-fade-up">
          <div className="flex items-center gap-3 rounded-[16px] bg-md-income-container text-md-on-income-container px-4 py-3 m3-elev-2">
            <span className="text-xs font-medium flex-1">
              CashFlow is ready to work offline.
            </span>
            <button
              onClick={() => setOfflineReady(false)}
              aria-label="Dismiss offline ready notice"
              className="p-1 rounded-full hover:bg-black/10"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Install Prompt Banner (subtle, dismissible) */}
      {canInstall && !installBannerDismissed && !needRefresh && !offlineReady && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-[80] animate-m3-fade-up">
          <div className="flex items-center gap-3 rounded-[20px] bg-md-primary-container text-md-on-primary-container p-3.5 m3-elev-2 border border-md-primary/15">
            <div className="w-10 h-10 rounded-xl bg-md-primary text-md-on-primary flex items-center justify-center shrink-0">
              <Download size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight">
                Install CashFlow
              </p>
              <p className="text-xs opacity-80 truncate">
                Add to home screen for fast offline access
              </p>
            </div>
            <button
              onClick={promptInstall}
              className="px-3.5 py-1.5 rounded-full bg-md-primary text-md-on-primary text-xs font-semibold hover:opacity-90 transition shrink-0"
            >
              Install
            </button>
            <button
              onClick={() => setInstallBannerDismissed(true)}
              aria-label="Dismiss install banner"
              className="p-1 rounded-full hover:bg-black/10 transition shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}

export function usePwa() {
  return useContext(PwaContext);
}
