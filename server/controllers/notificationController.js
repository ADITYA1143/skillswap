import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import AppError from "../utils/AppError.js";
import {
  assertNotificationRecipient,
  formatNotification,
  syncUpcomingSessionReminders,
} from "../services/notificationService.js";

// GET /api/notifications
export const listNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const unreadOnly = req.query.unreadOnly === "true";
    const limit = Math.min(Math.max(Number(req.query.limit) || 40, 1), 100);

    await syncUpcomingSessionReminders({
      userId,
      io: req.app.get("io"),
    });

    const query = { recipient: userId };
    if (unreadOnly) query.read = false;

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(query)
        .populate("actor", "-password -email")
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      Notification.countDocuments({ recipient: userId, read: false }),
    ]);

    return res.json({
      success: true,
      unreadCount,
      notifications: notifications.map(formatNotification),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/notifications/:id/read
export const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid notification ID.", 400, { code: "INVALID_ID" })
      );
    }

    const notification = await Notification.findById(id);
    assertNotificationRecipient(notification, req.user._id);

    if (!notification.read) {
      notification.read = true;
      notification.readAt = new Date();
      await notification.save();
    }

    const [populated, unreadCount] = await Promise.all([
      Notification.findById(notification._id)
        .populate("actor", "-password -email")
        .lean(),
      Notification.countDocuments({ recipient: req.user._id, read: false }),
    ]);

    return res.json({
      success: true,
      unreadCount,
      notification: formatNotification(populated),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { read: true, readAt: new Date() }
    );

    return res.json({
      success: true,
      unreadCount: 0,
      message: "All notifications marked as read.",
    });
  } catch (err) {
    return next(err);
  }
};
