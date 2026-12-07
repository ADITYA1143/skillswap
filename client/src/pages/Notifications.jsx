import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingSpinner from "../components/LoadingSpinner";
import NotificationItem from "../components/NotificationItem";
import Tabs from "../components/Tabs";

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <Tabs
            activeTab={tab}
            onChange={setTab}
            tabs={[
              { id: "all", label: "All", count: notifications.length },
              { id: "unread", label: "Unread", count: unreadCount },
            ]}
          />

          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="h-4 w-4 text-cobalt-700 dark:text-cobalt-300" />
              Mark all as read
            </Button>
          )}
        </div>

        {error && (
          <ErrorState message={error} onRetry={refreshNotifications} />
        )}

        {loading && notifications.length === 0 ? (
          <LoadingSpinner label="Loading notifications..." />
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
          <EmptyState
            icon={Bell}
            title={
              tab === "unread"
                ? "You're all caught up!"
                : "No notifications yet"
            }
            description="Activity from skill requests, messages, learning sessions, and reviews will appear here."
          />
        )}
      </div>
    </AppLayout>
  );
}

export default Notifications;
