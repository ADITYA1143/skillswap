import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import Review from "../models/Review.js";
import Session, { SESSION_STATUSES } from "../models/Session.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import {
  assertSessionAction,
  formatSession,
  validateSessionProposal,
} from "../services/sessionService.js";
import { notifySafely } from "../services/notificationService.js";

// POST /api/sessions
export const proposeSession = async (req, res, next) => {
  try {
    const {
      connectionId,
      mentorId,
      title,
      skill,
      scheduledAt,
      timezone,
      durationMinutes,
      meetingLink,
      description,
    } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(connectionId)) {
      return next(
        new AppError("Invalid connection ID.", 400, { code: "INVALID_ID" })
      );
    }

    const connection = await Connection.findById(connectionId).lean();
    const validated = validateSessionProposal({
      connection,
      proposerId: req.user._id,
      mentorId,
      title,
      skill,
      scheduledAt,
      timezone,
      durationMinutes,
      meetingLink,
      description,
    });

    const created = await Session.create({
      connection: connection._id,
      ...validated,
      status: "Proposed",
    });

    const populated = await Session.findById(created._id)
      .populate("mentor", "-password -email")
      .populate("learner", "-password -email")
      .lean();

    const peerId = validated.participants.find(
      (id) => String(id) !== String(req.user._id)
    );
    await notifySafely({
      recipientId: peerId,
      actorId: req.user._id,
      type: "session_proposed",
      title: "New Session Invitation",
      message: `${req.user.name} proposed "${validated.title}" (${validated.skill}).`,
      link: "/sessions",
      resourceId: created._id,
      io: req.app.get("io"),
    });

    return res.status(201).json({
      success: true,
      message: "Learning session proposed.",
      session: formatSession(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/sessions
export const listSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { filter = "all", status = "" } = req.query;

    const query = { participants: userId };
    if (status && SESSION_STATUSES.includes(status)) {
      query.status = status;
    } else if (filter === "upcoming") {
      query.status = { $in: ["Proposed", "Confirmed"] };
    } else if (filter === "past") {
      query.status = { $in: ["Completed", "Cancelled"] };
    }

    const sortOrder = filter === "past" ? { scheduledAt: -1 } : { scheduledAt: 1 };

    const [sessions, myReviews] = await Promise.all([
      Session.find(query)
        .populate("mentor", "-password -email")
        .populate("learner", "-password -email")
        .sort(sortOrder)
        .lean(),
      Review.find({ reviewer: userId }).select("session").lean(),
    ]);

    const reviewedSessionIds = new Set(
      myReviews.map((r) => String(r.session))
    );

    const formatted = sessions.map((s) =>
      formatSession(s, userId, { reviewedSessionIds })
    );

    const upcomingCount = formatted.filter((s) =>
      ["Proposed", "Confirmed"].includes(s.status)
    ).length;

    return res.json({
      success: true,
      count: formatted.length,
      upcomingCount,
      sessions: formatted,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/sessions/:id/accept
export const acceptSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid session ID.", 400, { code: "INVALID_ID" })
      );
    }

    const session = await Session.findById(id);
    assertSessionAction({ session, actorId: req.user._id, action: "accept" });

    session.status = "Confirmed";
    await session.save();

    const populated = await Session.findById(session._id)
      .populate("mentor", "-password -email")
      .populate("learner", "-password -email")
      .lean();

    await notifySafely({
      recipientId: session.proposer,
      actorId: req.user._id,
      type: "session_confirmed",
      title: "Session Confirmed",
      message: `${req.user.name} confirmed "${session.title}".`,
      link: "/sessions",
      resourceId: session._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Session confirmed!",
      session: formatSession(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/sessions/:id/reschedule
export const rescheduleSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid session ID.", 400, { code: "INVALID_ID" })
      );
    }

    const session = await Session.findById(id);
    assertSessionAction({
      session,
      actorId: req.user._id,
      action: "reschedule",
    });

    const connection = await Connection.findById(session.connection).lean();
    const { scheduledAt, timezone, durationMinutes, meetingLink, description } =
      req.body || {};

    const validated = validateSessionProposal({
      connection,
      proposerId: req.user._id,
      mentorId: session.mentor,
      title: session.title,
      skill: session.skill,
      scheduledAt: scheduledAt ?? session.scheduledAt,
      timezone: timezone ?? session.timezone,
      durationMinutes: durationMinutes ?? session.durationMinutes,
      meetingLink: meetingLink ?? session.meetingLink,
      description: description ?? session.description,
    });

    session.scheduledAt = validated.scheduledAt;
    session.timezone = validated.timezone;
    session.durationMinutes = validated.durationMinutes;
    session.meetingLink = validated.meetingLink;
    session.description = validated.description;
    session.proposer = req.user._id;
    session.status = "Proposed";
    await session.save();

    const populated = await Session.findById(session._id)
      .populate("mentor", "-password -email")
      .populate("learner", "-password -email")
      .lean();

    const peerId = (session.participants || []).find(
      (p) => String(p) !== String(req.user._id)
    );
    await notifySafely({
      recipientId: peerId,
      actorId: req.user._id,
      type: "session_proposed",
      title: "Session Rescheduled",
      message: `${req.user.name} proposed a new time for "${session.title}".`,
      link: "/sessions",
      resourceId: session._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Session rescheduled and sent for confirmation.",
      session: formatSession(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/sessions/:id/complete
export const completeSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid session ID.", 400, { code: "INVALID_ID" })
      );
    }

    const updated = await Session.findOneAndUpdate(
      { _id: id, participants: req.user._id, status: "Confirmed" },
      {
        status: "Completed",
        completedAt: new Date(),
        completedBy: req.user._id,
      },
      { new: true }
    );

    if (!updated) {
      const existing = await Session.findById(id).lean();
      assertSessionAction({
        session: existing,
        actorId: req.user._id,
        action: "complete",
      });
    }

    await User.updateMany(
      { _id: { $in: updated.participants } },
      { $inc: { completedSessions: 1 } }
    );

    const populated = await Session.findById(updated._id)
      .populate("mentor", "-password -email")
      .populate("learner", "-password -email")
      .lean();

    const peerId = (updated.participants || []).find(
      (p) => String(p) !== String(req.user._id)
    );
    await notifySafely({
      recipientId: peerId,
      actorId: req.user._id,
      type: "session_completed",
      title: "Session Completed",
      message: `${req.user.name} marked "${updated.title}" as completed. Leave a review!`,
      link: "/sessions",
      resourceId: updated._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Session marked as completed! You can now leave feedback.",
      session: formatSession(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/sessions/:id/cancel
export const cancelSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid session ID.", 400, { code: "INVALID_ID" })
      );
    }

    const session = await Session.findById(id);
    assertSessionAction({ session, actorId: req.user._id, action: "cancel" });

    session.status = "Cancelled";
    session.cancelledBy = req.user._id;
    session.cancelReason =
      typeof req.body?.reason === "string"
        ? req.body.reason.trim().slice(0, 300)
        : "";
    await session.save();

    const populated = await Session.findById(session._id)
      .populate("mentor", "-password -email")
      .populate("learner", "-password -email")
      .lean();

    const peerId = (session.participants || []).find(
      (p) => String(p) !== String(req.user._id)
    );
    await notifySafely({
      recipientId: peerId,
      actorId: req.user._id,
      type: "session_cancelled",
      title: "Session Cancelled",
      message: `${req.user.name} cancelled "${session.title}".`,
      link: "/sessions",
      resourceId: session._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Session cancelled.",
      session: formatSession(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};
