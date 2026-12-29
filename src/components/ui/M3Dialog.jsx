import { useEffect } from "react";
import { X } from "lucide-react";

export default function M3Dialog({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconTone = "primary",
  children,
  actions,
  maxWidth = "max-w-md",
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const toneClasses = {
    primary: "bg-md-primary-container text-md-on-primary-container",
    income: "bg-md-income-container text-md-on-income-container",
    expense: "bg-md-expense-container text-md-on-expense-container",
    neutral: "bg-md-surface-high text-md-on-surface-variant",
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[var(--md-scrim)] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`animate-m3-scale-in w-full ${maxWidth} rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 text-md-on-surface m3-elev-3 overflow-hidden max-h-[90dvh] flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || Icon) && (
          <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {Icon && (
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    toneClasses[iconTone] || toneClasses.primary
                  }`}
                >
                  <Icon size={20} />
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <h3 className="text-lg font-semibold leading-tight text-md-on-surface truncate">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <p className="text-sm text-md-on-surface-variant mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                aria-label="Close dialog"
                className="p-2 -mr-2 -mt-1 rounded-full text-md-on-surface-variant hover:bg-md-surface-container transition shrink-0"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}

        <div className="px-6 py-2 overflow-y-auto flex-1">{children}</div>

        {actions && (
          <div className="flex items-center justify-end gap-2 px-6 pt-3 pb-6 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
