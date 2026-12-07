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
    bg: "bg-indigo-50 text-indigo-600",
  },
  request_accepted: {
    icon: CheckCircle2,
    bg: "bg-green-50 text-green-600",
  },
  request_rejected: {
    icon: XCircle,
    bg: "bg-red-50 text-red-600",
  },
  new_message: {
    icon: MessageSquare,
    bg: "bg-teal-50 text-teal-600",
  },
  session_proposed: {
    icon: Calendar,
    bg: "bg-amber-50 text-amber-600",
  },
  session_confirmed: {
    icon: CheckCircle2,
    bg: "bg-indigo-50 text-indigo-600",
  },
  session_completed: {
    icon: CheckCircle2,
    bg: "bg-green-50 text-green-600",
  },
  session_cancelled: {
    icon: XCircle,
    bg: "bg-slate-100 text-slate-600",
  },
  session_reminder: {
    icon: Calendar,
    bg: "bg-violet-50 text-violet-600",
  },
  review_received: {
    icon: Star,
    bg: "bg-amber-50 text-amber-600",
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
    bg: "bg-slate-100 text-slate-600",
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
      className={`flex items-start gap-3 transition ${
        compact ? "p-3" : "p-4 sm:p-5 rounded-2xl border"
      } ${
        notification.read
          ? compact
            ? "bg-white hover:bg-slate-50"
            : "bg-white border-slate-200"
          : compact
          ? "bg-indigo-50/50 hover:bg-indigo-50"
          : "bg-indigo-50/40 border-indigo-200"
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
            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 truncate">
              {notification.title}
            </p>
            {!notification.read && (
              <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />
            )}
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 line-clamp-2">
            {notification.message}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{dateText}</p>
        </button>
      </div>

      {!notification.read && (
        <button
          type="button"
          onClick={() => onMarkRead?.(notification.id)}
          title="Mark as read"
          aria-label="Mark notification as read"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600 shrink-0"
        >
          <Check className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default NotificationItem;
