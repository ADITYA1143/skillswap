import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { NotificationContext } from "./notificationContextObject";

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || user?._id || null;
  const { socket } = useSocket();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshNotifications = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data?.notifications || []);
      setUnreadCount(res.data?.unreadCount || 0);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      return undefined;
    }

    let isMounted = true;
    API.get("/notifications")
      .then((res) => {
        if (!isMounted) return;
        setNotifications(res.data?.notifications || []);
        setUnreadCount(res.data?.unreadCount || 0);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load notifications."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!socket || !userId) return undefined;

    const handleIncoming = (notification) => {
      if (!notification) return;
      setNotifications((prev) => {
        if (prev.some((n) => n.id === notification.id)) return prev;
        return [notification, ...prev];
      });
      if (!notification.read) {
        setUnreadCount((c) => c + 1);
      }
    };

    socket.on("notification:new", handleIncoming);
    return () => {
      socket.off("notification:new", handleIncoming);
    };
  }, [socket, userId]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      const res = await API.patch(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? { ...n, read: true, readAt: res.data?.notification?.readAt || new Date().toISOString() }
            : n
        )
      );
      if (typeof res.data?.unreadCount === "number") {
        setUnreadCount(res.data.unreadCount);
      } else {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // Ignore transient mark-read failures.
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await API.patch("/notifications/read-all");
      const nowIso = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true, readAt: n.readAt || nowIso }))
      );
      setUnreadCount(0);
    } catch {
      // Ignore transient errors.
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications: userId ? notifications : [],
        unreadCount: userId ? unreadCount : 0,
        loading: userId ? loading : false,
        error: userId ? error : "",
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
