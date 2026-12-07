import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Connection, { buildPairKey } from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { getAllowedOrigins } from "../config/env.js";
import {
  assertConversationParticipant,
  formatMessage,
  validateMessageContent,
} from "../services/chatService.js";
import {
  notifySafely,
  syncUpcomingSessionReminders,
} from "../services/notificationService.js";

const extractSocketToken = (socket) => {
  const authToken = socket.handshake.auth?.token;
  if (authToken && typeof authToken === "string") {
    return authToken.replace(/^Bearer\s+/i, "").trim();
  }
  const header = socket.handshake.headers?.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return "";
};

export const initializeSocketServer = (httpServer) => {
  const allowedOrigins = getAllowedOrigins();

  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    },
  });

  // Track active socket IDs per user for accurate multi-tab presence.
  const onlineUsers = new Map();

  const getOnlineUserIds = () => Array.from(onlineUsers.keys());

  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password").lean();
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      socket.userId = String(user._id);
      return next();
    } catch {
      return next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);

    socket.join(`user:${userId}`);
    socket.emit("presence:list", { onlineUserIds: getOnlineUserIds() });
    socket.broadcast.emit("presence:update", { userId, online: true });

    syncUpcomingSessionReminders({ userId, io }).catch(() => {});

    socket.on("conversation:join", async (conversationId, ack) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          return ack?.({ ok: false, message: "Invalid conversation ID" });
        }
        const conversation = await Conversation.findById(conversationId).lean();
        assertConversationParticipant(conversation, userId);

        socket.join(`conv:${conversationId}`);
        return ack?.({ ok: true });
      } catch (err) {
        return ack?.({ ok: false, message: err.message });
      }
    });

    socket.on("conversation:leave", (conversationId) => {
      if (conversationId) {
        socket.leave(`conv:${conversationId}`);
      }
    });

    socket.on("message:send", async (payload, ack) => {
      try {
        const { conversationId, content } = payload || {};
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          return ack?.({ ok: false, message: "Invalid conversation ID" });
        }

        const conversation = await Conversation.findById(conversationId);
        assertConversationParticipant(conversation, userId);

        const peerId = conversation.participants.find(
          (p) => String(p) !== userId
        );
        const pairKey = buildPairKey(userId, peerId);
        const activeConnection = await Connection.findOne({
          pairKey,
          status: "Active",
        }).lean();

        if (!activeConnection) {
          return ack?.({
            ok: false,
            message: "This connection is no longer active.",
          });
        }

        const cleanContent = validateMessageContent(content);
        const created = await Message.create({
          conversation: conversation._id,
          sender: userId,
          content: cleanContent,
          readBy: [userId],
        });

        conversation.lastMessage = {
          text: cleanContent,
          sender: userId,
          sentAt: created.createdAt,
        };
        conversation.lastMessageAt = created.createdAt;
        await conversation.save();

        const formatted = formatMessage(created);

        io.to(`conv:${conversationId}`).emit("message:new", formatted);
        for (const participant of conversation.participants) {
          io.to(`user:${String(participant)}`).emit("conversation:updated", {
            conversationId: String(conversationId),
            lastMessage: formatted,
          });
        }

        await notifySafely({
          recipientId: peerId,
          actorId: userId,
          type: "new_message",
          title: `New message from ${socket.user.name}`,
          message: cleanContent.slice(0, 120),
          link: `/messages?conversationId=${conversationId}`,
          resourceId: created._id,
          io,
        });

        return ack?.({ ok: true, message: formatted });
      } catch (err) {
        return ack?.({ ok: false, message: err.message });
      }
    });

    socket.on("message:read", async ({ conversationId } = {}) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) return;
        const conversation = await Conversation.findById(conversationId).lean();
        assertConversationParticipant(conversation, userId);

        await Message.updateMany(
          {
            conversation: conversationId,
            sender: { $ne: userId },
            readBy: { $ne: userId },
          },
          { $addToSet: { readBy: userId } }
        );

        socket.to(`conv:${conversationId}`).emit("message:read", {
          conversationId: String(conversationId),
          readerId: userId,
        });
      } catch {
        // Ignore unauthorized or invalid read notifications.
      }
    });

    socket.on("typing:start", async ({ conversationId } = {}) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) return;
        const conversation = await Conversation.findById(conversationId).lean();
        assertConversationParticipant(conversation, userId);

        socket.to(`conv:${conversationId}`).emit("typing:update", {
          conversationId: String(conversationId),
          userId,
          isTyping: true,
        });
      } catch {
        // Ignore unauthorized typing events.
      }
    });

    socket.on("typing:stop", async ({ conversationId } = {}) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) return;
        const conversation = await Conversation.findById(conversationId).lean();
        assertConversationParticipant(conversation, userId);

        socket.to(`conv:${conversationId}`).emit("typing:update", {
          conversationId: String(conversationId),
          userId,
          isTyping: false,
        });
      } catch {
        // Ignore unauthorized typing events.
      }
    });

    socket.on("disconnect", () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          socket.broadcast.emit("presence:update", { userId, online: false });
        }
      }
    });
  });

  return io;
};
