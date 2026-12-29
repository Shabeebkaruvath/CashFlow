import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SettingsPageHeader({ title, subtitle, backTo = "/settings" }) {
  const navigate = useNavigate();

  return (
    <header className="flex items-center gap-3 mb-6">
      <button
        onClick={() => navigate(backTo)}
        aria-label="Go back"
        className="p-2.5 rounded-full bg-md-surface-container text-md-on-surface hover:bg-md-surface-high transition shrink-0"
      >
        <ArrowLeft size={20} />
      </button>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-md-on-surface truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs sm:text-sm text-md-on-surface-variant truncate">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
