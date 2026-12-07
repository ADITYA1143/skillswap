import mongoose from "mongoose";
import Connection, { buildPairKey } from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import AppError from "../utils/AppError.js";
import { formatConversation } from "../services/chatService.js";

// GET /api/conversations
export const listConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const conversations = await Conversation.find({ participants: userId })
      .populate("participants", "-password -email")
      .populate("connection", "status")
      .sort({ lastMessageAt: -1 })
      .lean();

    const convIds = conversations.map((c) => c._id);

    // Count unread messages per conversation where sender != userId and userId not in readBy.
    const unreadAgg = convIds.length
      ? await Message.aggregate([
          {
            $match: {
              conversation: { $in: convIds },
              sender: { $ne: userId },
              readBy: { $ne: userId },
            },
          },
          {
            $group: {
              _id: "$conversation",
              count: { $sum: 1 },
            },
          },
        ])
      : [];

    const unreadMap = new Map(
      unreadAgg.map((row) => [String(row._id), row.count])
    );

    const formatted = conversations.map((conv) =>
      formatConversation(conv, userId, {
        unreadCount: unreadMap.get(String(conv._id)) || 0,
        connectionStatus: conv.connection?.status || "Active",
      })
    );

    const totalUnread = formatted.reduce((sum, c) => sum + c.unreadCount, 0);

    return res.json({
      success: true,
      totalUnread,
      conversations: formatted,
    });
  } catch (err) {
    return next(err);
  }
};

// POST /api/conversations
export const startOrGetConversation = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { participantId } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(participantId)) {
      return next(
        new AppError("Invalid participant ID.", 400, { code: "INVALID_ID" })
      );
    }

    if (String(userId) === String(participantId)) {
      return next(
        new AppError("Cannot start a conversation with yourself.", 400, {
          code: "SELF_CONVERSATION",
        })
      );
    }

    const pairKey = buildPairKey(userId, participantId);
    const activeConnection = await Connection.findOne({
      pairKey,
      status: "Active",
    }).lean();

    // Check if an existing conversation already exists (e.g. if connection ended later, allow read-only viewing)
    let conversation = await Conversation.findOne({ pairKey })
      .populate("participants", "-password -email")
      .populate("connection", "status");

    if (!conversation && !activeConnection) {
      return next(
        new AppError(
          "You can only start private conversations with accepted learning connections.",
          403,
          { code: "NOT_CONNECTED" }
        )
      );
    }

    if (!conversation) {
      const sortedParticipants = [userId, participantId].sort((a, b) =>
        String(a).localeCompare(String(b))
      );

      conversation = await Conversation.create({
        participants: sortedParticipants,
        pairKey,
        connection: activeConnection._id,
        lastMessageAt: new Date(),
      });

      conversation = await Conversation.findById(conversation._id)
        .populate("participants", "-password -email")
        .populate("connection", "status");
    }

    const unreadCount = await Message.countDocuments({
      conversation: conversation._id,
      sender: { $ne: userId },
      readBy: { $ne: userId },
    });

    return res.json({
      success: true,
      conversation: formatConversation(conversation, userId, {
        unreadCount,
        connectionStatus:
          conversation.connection?.status || activeConnection?.status || "Active",
      }),
    });
  } catch (err) {
    return next(err);
  }
};
