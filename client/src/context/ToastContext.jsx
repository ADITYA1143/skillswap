import { useCallback, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { ToastContext } from "./toastContextObject";

const TOAST_STYLES = {
  success: {
    ring: "border-l-4 border-l-botanical-600 dark:border-l-botanical-400",
    icon: CheckCircle2,
    iconColor: "text-semantic-success dark:text-botanical-400",
  },
  error: {
    ring: "border-l-4 border-l-semantic-error dark:border-l-red-400",
    icon: AlertCircle,
    iconColor: "text-semantic-error dark:text-red-400",
  },
  info: {
    ring: "border-l-4 border-l-cobalt-600 dark:border-l-cobalt-400",
    icon: Info,
    iconColor: "text-cobalt-700 dark:text-cobalt-400",
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, { type = "info", duration = 4000 } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Glassmorphic Floating Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`glass-popover pointer-events-auto animate-fade-up flex items-start gap-3 rounded-xl p-3.5 text-ink ${style.ring}`}
            >
              <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${style.iconColor}`} />
              <p className="text-sm font-medium flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
