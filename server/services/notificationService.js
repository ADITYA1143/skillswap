import Notification from "../models/Notification.js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";

export const formatNotification = (doc) => {
  if (!doc) return null;
  const actorObj =
    doc.actor && typeof doc.actor === "object" && doc.actor.name
      ? formatPublicUser(doc.actor)
      : doc.actor
      ? { id: String(doc.actor) }
      : null;

  return {
    id: String(doc._id),
    _id: String(doc._id),
    recipientId: String(doc.recipient?._id || doc.recipient),
    actor: actorObj,
    type: doc.type,
    title: doc.title,
    message: doc.message,
    link: doc.link || "",
    resourceId: doc.resourceId || "",
    read: Boolean(doc.read),
    readAt: doc.readAt || null,
    createdAt: doc.createdAt,
  };
};

export const assertNotificationRecipient = (notification, userId) => {
  if (!notification) {
    throw new AppError("Notification not found.", 404, {
      code: "NOTIFICATION_NOT_FOUND",
    });
  }

  if (String(notification.recipient) !== String(userId)) {
    throw new AppError(
      "You are not authorized to access this notification.",
      403,
      { code: "FORBIDDEN" }
    );
  }
};

/**
 * Persists a notification and emits it in real time via Socket.IO if `io` is available.
 * Never notifies a user about their own action.
 */
export const createAndEmitNotification = async ({
  recipientId,
  actorId = null,
  type,
  title,
  message,
  link = "",
  resourceId = "",
  io = null,
  NotificationModel = Notification,
}) => {
  if (!recipientId) return null;
  if (actorId && String(recipientId) === String(actorId)) {
    return null;
  }

  const created = await NotificationModel.create({
    recipient: recipientId,
    actor: actorId || null,
    type,
    title: String(title || "").trim().slice(0, 120),
    message: String(message || "").trim().slice(0, 300),
    link: String(link || "").trim().slice(0, 200),
    resourceId: resourceId ? String(resourceId) : "",
    read: false,
  });

  const populated =
    typeof NotificationModel.findById === "function"
      ? await NotificationModel.findById(created._id)
          .populate("actor", "-password -email")
          .lean()
      : created;

  const formatted = formatNotification(populated || created);

  if (io) {
    io.to(`user:${String(recipientId)}`).emit("notification:new", formatted);
  }

  return formatted;
};

/**
 * Best-effort wrapper so notification failures never abort primary mutations.
 */
export const notifySafely = async (params) => {
  try {
    return await createAndEmitNotification(params);
  } catch (err) {
    console.error("Notification dispatch warning:", err.message);
    return null;
  }
};

/**
 * Generates persistent reminders for Confirmed sessions starting within 24 hours
 * if a reminder has not already been issued for that session & recipient.
 */
export const syncUpcomingSessionReminders = async ({
  userId,
  io = null,
  now = new Date(),
  SessionModel = Session,
  NotificationModel = Notification,
}) => {
  const windowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const upcoming = await SessionModel.find({
    participants: userId,
    status: "Confirmed",
    scheduledAt: { $gt: now, $lte: windowEnd },
  })
    .select("_id title skill scheduledAt")
    .lean();

  if (!upcoming.length) return [];

  const resourceIds = upcoming.map((s) => String(s._id));
  const existing = await NotificationModel.find({
    recipient: userId,
    type: "session_reminder",
    resourceId: { $in: resourceIds },
  })
    .select("resourceId")
    .lean();

  const existingSet = new Set(existing.map((e) => String(e.resourceId)));
  const createdReminders = [];

  for (const sess of upcoming) {
    const sessId = String(sess._id);
    if (existingSet.has(sessId)) continue;

    const hoursAway = Math.max(
      1,
      Math.round((new Date(sess.scheduledAt).getTime() - now.getTime()) / 3600000)
    );

    const reminder = await notifySafely({
      recipientId: userId,
      type: "session_reminder",
      title: "Upcoming Learning Session",
      message: `"${sess.title}" (${sess.skill}) starts in about ${hoursAway} hour${
        hoursAway === 1 ? "" : "s"
      }.`,
      link: "/sessions",
      resourceId: sessId,
      io,
      NotificationModel,
    });

    if (reminder) createdReminders.push(reminder);
  }

  return createdReminders;
};
