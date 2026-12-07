import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  MessageSquare,
  Star,
  XCircle,
} from "lucide-react";

const TYPE_META = {
  request_received: {
    icon: ArrowLeftRight,
    bg: "bg-cobalt-50 text-cobalt-700 border border-cobalt-200/70 dark:bg-cobalt-950/60 dark:text-cobalt-300 dark:border-cobalt-800",
  },
  request_accepted: {
    icon: CheckCircle2,
    bg: "bg-emerald-50 text-semantic-success border border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  request_rejected: {
    icon: XCircle,
    bg: "bg-red-50 text-semantic-error border border-red-200/70 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
  },
  new_message: {
    icon: MessageSquare,
    bg: "bg-botanical-50 text-botanical-700 border border-botanical-200/70 dark:bg-botanical-950/60 dark:text-botanical-300 dark:border-botanical-800",
  },
  session_proposed: {
    icon: Calendar,
    bg: "bg-amberwarm-50 text-amberwarm-700 border border-amberwarm-200/70 dark:bg-amberwarm-950/60 dark:text-amberwarm-300 dark:border-amberwarm-800",
  },
  session_confirmed: {
    icon: CheckCircle2,
    bg: "bg-cobalt-50 text-cobalt-700 border border-cobalt-200/70 dark:bg-cobalt-950/60 dark:text-cobalt-300 dark:border-cobalt-800",
  },
  session_completed: {
    icon: CheckCircle2,
    bg: "bg-emerald-50 text-semantic-success border border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  session_cancelled: {
    icon: XCircle,
    bg: "bg-surface-muted text-ink-secondary border border-line",
  },
  session_reminder: {
    icon: Calendar,
    bg: "bg-cobalt-50 text-cobalt-700 border border-cobalt-200/70 dark:bg-cobalt-950/60 dark:text-cobalt-300 dark:border-cobalt-800",
  },
  review_received: {
    icon: Star,
    bg: "bg-amberwarm-50 text-amberwarm-700 border border-amberwarm-200/70 dark:bg-amberwarm-950/60 dark:text-amberwarm-300 dark:border-amberwarm-800",
  },
};

function NotificationItem({
  notification,
  compact = false,
  onMarkRead,
  onNavigate,
}) {
  const navigate = useNavigate();
  const meta = TYPE_META[notification.type] || {
    icon: Bell,
    bg: "bg-surface-muted text-ink-secondary border border-line",
  };
  const Icon = meta.icon;

  const dateText = notification.createdAt
    ? new Date(notification.createdAt).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const handleOpen = () => {
    if (!notification.read) {
      onMarkRead?.(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
    onNavigate?.();
  };

  return (
    <div
      className={`flex items-start gap-3 transition-colors ${
        compact ? "p-3.5" : "p-4 sm:p-5 rounded-2xl border shadow-card"
      } ${
        notification.read
          ? compact
            ? "bg-transparent hover:bg-surface-muted/80"
            : "bg-surface border-line"
          : compact
          ? "bg-cobalt-50/75 hover:bg-cobalt-50 dark:bg-cobalt-950/50 dark:hover:bg-cobalt-950/80"
          : "bg-cobalt-50/50 border-cobalt-200 dark:bg-cobalt-950/45 dark:border-cobalt-800"
      }`}
    >
      <div
        className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${meta.bg}`}
      >
        <Icon className="h-4 w-4" />
      </div>

      <div className="flex-1 min-w-0">
        <button
          type="button"
          onClick={handleOpen}
          className="text-left w-full group"
        >
          <div className="flex items-center gap-2">
            <p className="font-display text-sm font-semibold text-ink group-hover:text-cobalt-700 dark:group-hover:text-cobalt-300 truncate">
              {notification.title}
            </p>
            {!notification.read && (
              <span
                aria-label="Unread notification"
                className="h-2 w-2 rounded-full bg-cobalt-700 dark:bg-cobalt-400 shrink-0"
              />
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary line-clamp-2 leading-relaxed">
            {notification.message}
          </p>
          {dateText && (
            <p className="mt-1 font-mono text-[11px] text-ink-muted tabular-nums">
              {dateText}
            </p>
          )}
        </button>
      </div>

      {!notification.read && (
        <button
          type="button"
          onClick={() => onMarkRead?.(notification.id)}
          title="Mark as read"
          aria-label="Mark notification as read"
          className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-cobalt-700 dark:hover:text-cobalt-300 shrink-0 transition"
        >
          <Check className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default NotificationItem;
