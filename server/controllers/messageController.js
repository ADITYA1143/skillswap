import mongoose from "mongoose";
import Connection, { buildPairKey } from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import AppError from "../utils/AppError.js";
import {
  assertConversationParticipant,
  formatConversation,
  formatMessage,
  validateMessageContent,
} from "../services/chatService.js";
import { notifySafely } from "../services/notificationService.js";

// GET /api/messages/:conversationId
export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return next(
        new AppError("Invalid conversation ID.", 400, { code: "INVALID_ID" })
      );
    }

    const userId = req.user._id;
    const conversation = await Conversation.findById(conversationId)
      .populate("participants", "-password -email")
      .populate("connection", "status");

    assertConversationParticipant(conversation, userId);

    // Mark incoming unread messages as read when user opens the conversation.
    await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: userId },
        readBy: { $ne: userId },
      },
      { $addToSet: { readBy: userId } }
    );

    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
    const messages = await Message.find({ conversation: conversationId })
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();

    const io = req.app.get("io");
    if (io) {
      io.to(`conv:${conversationId}`).emit("message:read", {
        conversationId: String(conversationId),
        readerId: String(userId),
      });
    }

    return res.json({
      success: true,
      conversation: formatConversation(conversation, userId, {
        unreadCount: 0,
        connectionStatus: conversation.connection?.status || "Active",
      }),
      messages: messages.map(formatMessage),
    });
  } catch (err) {
    return next(err);
  }
};

// POST /api/messages/:conversationId
export const sendMessageRest = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return next(
        new AppError("Invalid conversation ID.", 400, { code: "INVALID_ID" })
      );
    }

    const userId = req.user._id;
    const conversation = await Conversation.findById(conversationId).populate(
      "connection",
      "status"
    );
    assertConversationParticipant(conversation, userId);

    const otherParticipant = conversation.participants.find(
      (p) => String(p) !== String(userId)
    );
    const pairKey = buildPairKey(userId, otherParticipant);
    const activeConnection = await Connection.findOne({
      pairKey,
      status: "Active",
    }).lean();

    if (!activeConnection) {
      return next(
        new AppError(
          "You can only send messages to active connections.",
          403,
          { code: "CONNECTION_INACTIVE" }
        )
      );
    }

    const content = validateMessageContent(req.body?.content);
    const created = await Message.create({
      conversation: conversation._id,
      sender: userId,
      content,
      readBy: [userId],
    });

    conversation.lastMessage = {
      text: content,
      sender: userId,
      sentAt: created.createdAt,
    };
    conversation.lastMessageAt = created.createdAt;
    await conversation.save();

    const formatted = formatMessage(created);
    const io = req.app.get("io");
    if (io) {
      io.to(`conv:${conversationId}`).emit("message:new", formatted);
      for (const participant of conversation.participants) {
        io.to(`user:${String(participant)}`).emit("conversation:updated", {
          conversationId: String(conversationId),
          lastMessage: formatted,
        });
      }
    }

    await notifySafely({
      recipientId: otherParticipant,
      actorId: userId,
      type: "new_message",
      title: `New message from ${req.user.name}`,
      message: content.slice(0, 120),
      link: `/messages?conversationId=${conversationId}`,
      resourceId: created._id,
      io,
    });

    return res.status(201).json({
      success: true,
      message: formatted,
    });
  } catch (err) {
    return next(err);
  }
};
