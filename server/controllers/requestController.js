import mongoose from "mongoose";
import Connection, { buildPairKey } from "../models/Connection.js";
import SkillExchangeRequest, {
  REQUEST_STATUSES,
} from "../models/SkillExchangeRequest.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import {
  assertRequestTransition,
  formatRequestDocument,
  validateRequestCreation,
} from "../services/requestService.js";
import { notifySafely } from "../services/notificationService.js";

// POST /api/requests
export const sendSkillRequest = async (req, res, next) => {
  try {
    const {
      receiverId,
      offeredSkillName,
      requestedSkillName,
      message = "",
    } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return next(
        new AppError("Invalid recipient user ID.", 400, { code: "INVALID_ID" })
      );
    }

    const senderId = req.user._id;
    const pairKey = buildPairKey(senderId, receiverId);

    const [receiver, existingConnection, existingPendingRequest] =
      await Promise.all([
        User.findById(receiverId).select("-password -email"),
        Connection.findOne({ pairKey, status: "Active" }).lean(),
        SkillExchangeRequest.findOne({
          status: "Pending",
          $or: [
            { sender: senderId, receiver: receiverId },
            { sender: receiverId, receiver: senderId },
          ],
        }).lean(),
      ]);

    const validated = validateRequestCreation({
      sender: req.user,
      receiver,
      offeredSkillName,
      requestedSkillName,
      message,
      existingConnection,
      existingPendingRequest,
    });

    const created = await SkillExchangeRequest.create({
      sender: senderId,
      receiver: receiver._id,
      offeredSkill: validated.offeredSkill,
      requestedSkill: validated.requestedSkill,
      message: validated.message,
      status: "Pending",
    });

    const populated = await SkillExchangeRequest.findById(created._id)
      .populate("sender", "-password -email")
      .populate("receiver", "-password -email");

    await notifySafely({
      recipientId: receiver._id,
      actorId: senderId,
      type: "request_received",
      title: "New Skill Exchange Request",
      message: `${req.user.name} wants to learn ${validated.requestedSkill.name} and offered ${validated.offeredSkill.name}.`,
      link: "/requests",
      resourceId: created._id,
      io: req.app.get("io"),
    });

    return res.status(201).json({
      success: true,
      message: "Skill exchange request sent successfully.",
      request: formatRequestDocument(populated),
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/requests
export const listRequests = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { box = "all", status = "" } = req.query;

    const filter = {};
    if (box === "incoming") {
      filter.receiver = userId;
    } else if (box === "outgoing") {
      filter.sender = userId;
    } else {
      filter.$or = [{ sender: userId }, { receiver: userId }];
    }

    if (status && REQUEST_STATUSES.includes(status)) {
      filter.status = status;
    }

    const [requests, incomingPendingCount, outgoingPendingCount] =
      await Promise.all([
        SkillExchangeRequest.find(filter)
          .populate("sender", "-password -email")
          .populate("receiver", "-password -email")
          .sort({ createdAt: -1 })
          .lean(),
        SkillExchangeRequest.countDocuments({
          receiver: userId,
          status: "Pending",
        }),
        SkillExchangeRequest.countDocuments({
          sender: userId,
          status: "Pending",
        }),
      ]);

    return res.json({
      success: true,
      counts: {
        incomingPending: incomingPendingCount,
        outgoingPending: outgoingPendingCount,
      },
      requests: requests.map(formatRequestDocument),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/requests/:id/accept
export const acceptRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid request ID.", 400, { code: "INVALID_ID" })
      );
    }

    const userId = req.user._id;
    const updated = await SkillExchangeRequest.findOneAndUpdate(
      { _id: id, receiver: userId, status: "Pending" },
      { status: "Accepted", respondedAt: new Date() },
      { new: true }
    );

    if (!updated) {
      const existing = await SkillExchangeRequest.findById(id).lean();
      assertRequestTransition({
        request: existing,
        actorId: userId,
        action: "accept",
      });
    }

    const pairKey = buildPairKey(updated.sender, updated.receiver);
    const sortedUsers = [updated.sender, updated.receiver].sort((a, b) =>
      String(a).localeCompare(String(b))
    );

    const connection = await Connection.findOneAndUpdate(
      { pairKey },
      {
        $set: {
          users: sortedUsers,
          request: updated._id,
          exchangedSkills: [
            {
              mentor: updated.sender,
              learner: updated.receiver,
              skillName: updated.offeredSkill.name,
              category: updated.offeredSkill.category || "Other",
            },
            {
              mentor: updated.receiver,
              learner: updated.sender,
              skillName: updated.requestedSkill.name,
              category: updated.requestedSkill.category || "Other",
            },
          ],
          status: "Active",
          connectedAt: new Date(),
          endedAt: null,
          endedBy: null,
        },
      },
      { upsert: true, new: true }
    );

    // Cancel any reverse pending request between the same pair to keep state clean.
    await SkillExchangeRequest.updateMany(
      {
        _id: { $ne: updated._id },
        sender: updated.receiver,
        receiver: updated.sender,
        status: "Pending",
      },
      { status: "Cancelled", respondedAt: new Date() }
    );

    const populated = await SkillExchangeRequest.findById(updated._id)
      .populate("sender", "-password -email")
      .populate("receiver", "-password -email");

    await notifySafely({
      recipientId: updated.sender,
      actorId: userId,
      type: "request_accepted",
      title: "Skill Request Accepted",
      message: `${req.user.name} accepted your skill exchange request! You can now message and schedule sessions.`,
      link: "/connections",
      resourceId: connection._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Request accepted! You are now connected.",
      request: formatRequestDocument(populated),
      connectionId: String(connection._id),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/requests/:id/reject
export const rejectRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid request ID.", 400, { code: "INVALID_ID" })
      );
    }

    const userId = req.user._id;
    const updated = await SkillExchangeRequest.findOneAndUpdate(
      { _id: id, receiver: userId, status: "Pending" },
      { status: "Rejected", respondedAt: new Date() },
      { new: true }
    );

    if (!updated) {
      const existing = await SkillExchangeRequest.findById(id).lean();
      assertRequestTransition({
        request: existing,
        actorId: userId,
        action: "reject",
      });
    }

    const populated = await SkillExchangeRequest.findById(updated._id)
      .populate("sender", "-password -email")
      .populate("receiver", "-password -email");

    await notifySafely({
      recipientId: updated.sender,
      actorId: userId,
      type: "request_rejected",
      title: "Skill Request Declined",
      message: `${req.user.name} declined your skill exchange request for ${updated.requestedSkill?.name}.`,
      link: "/requests",
      resourceId: updated._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Request rejected.",
      request: formatRequestDocument(populated),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/requests/:id/cancel
export const cancelRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid request ID.", 400, { code: "INVALID_ID" })
      );
    }

    const userId = req.user._id;
    const updated = await SkillExchangeRequest.findOneAndUpdate(
      { _id: id, sender: userId, status: "Pending" },
      { status: "Cancelled", respondedAt: new Date() },
      { new: true }
    );

    if (!updated) {
      const existing = await SkillExchangeRequest.findById(id).lean();
      assertRequestTransition({
        request: existing,
        actorId: userId,
        action: "cancel",
      });
    }

    const populated = await SkillExchangeRequest.findById(updated._id)
      .populate("sender", "-password -email")
      .populate("receiver", "-password -email");

    await notifySafely({
      recipientId: updated.sender,
      actorId: userId,
      type: "request_accepted",
      title: "Skill Request Accepted",
      message: `${req.user.name} accepted your skill exchange request! You can now message and schedule sessions.`,
      link: "/connections",
      resourceId: connection._id,
      io: req.app.get("io"),
    });

    return res.json({
      success: true,
      message: "Request cancelled.",
      request: formatRequestDocument(populated),
    });
  } catch (err) {
    return next(err);
  }
};
