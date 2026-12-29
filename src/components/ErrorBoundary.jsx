import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("CashFlow runtime error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-md-surface text-md-on-surface p-6">
          <div className="w-full max-w-md rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 p-7 m3-elev-2 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-md-expense-container text-md-on-expense-container flex items-center justify-center mx-auto">
              <AlertTriangle size={28} />
            </div>
            <h1 className="text-xl font-bold text-md-on-surface">
              Something went wrong
            </h1>
            <p className="text-sm text-md-on-surface-variant">
              {this.state.error?.message ||
                "CashFlow hit an unexpected error while rendering."}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition"
            >
              <RotateCcw size={16} />
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
