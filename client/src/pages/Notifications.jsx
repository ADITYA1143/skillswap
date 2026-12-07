import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import AppLayout from "../components/AppLayout";
import NotificationItem from "../components/NotificationItem";

function Notifications() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refreshNotifications,
  } = useNotifications();
  const [tab, setTab] = useState("all");

  const visible =
    tab === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <AppLayout
      title="Notifications"
      subtitle="Stay updated on requests, messages, sessions, and reviews"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("all")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === "all"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("unread")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === "unread"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <CheckCheck className="h-4 w-4 text-indigo-600" />
              Mark all as read
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={refreshNotifications}
              className="text-xs font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading && notifications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Loading notifications...</p>
          </div>
        ) : visible.length > 0 ? (
          <div className="space-y-3">
            {visible.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                onMarkRead={markAsRead}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-2">
            <Bell className="h-8 w-8 text-slate-400 mx-auto" />
            <h2 className="text-base font-semibold text-slate-900">
              {tab === "unread"
                ? "You're all caught up!"
                : "No notifications yet"}
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Activity from skill requests, messages, learning sessions, and
              reviews will appear here.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Notifications;
