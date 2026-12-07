import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import AppError from "../utils/AppError.js";
import {
  assertConnectionParticipant,
  formatConnection,
} from "../services/connectionService.js";

// GET /api/connections
export const listConnections = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const status = req.query.status === "Ended" ? "Ended" : "Active";

    const [connections, conversations] = await Promise.all([
      Connection.find({ users: userId, status })
        .populate("users", "-password -email")
        .sort({ connectedAt: -1 })
        .lean(),
      Conversation.find({ participants: userId })
        .select("_id connection")
        .lean(),
    ]);

    const convByConnection = new Map();
    for (const conv of conversations) {
      if (conv.connection) {
        convByConnection.set(String(conv.connection), String(conv._id));
      }
    }

    const formatted = connections.map((conn) => ({
      ...formatConnection(conn, userId),
      conversationId: convByConnection.get(String(conn._id)) || null,
    }));

    return res.json({
      success: true,
      count: formatted.length,
      connections: formatted,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/connections/:id
export const getConnectionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid connection ID.", 400, { code: "INVALID_ID" })
      );
    }

    const connection = await Connection.findById(id)
      .populate("users", "-password -email")
      .lean();
    assertConnectionParticipant(connection, req.user._id);

    return res.json({
      success: true,
      connection: formatConnection(connection, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/connections/:id/end
export const endConnection = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(
        new AppError("Invalid connection ID.", 400, { code: "INVALID_ID" })
      );
    }

    const connection = await Connection.findById(id);
    assertConnectionParticipant(connection, req.user._id);

    if (connection.status !== "Active") {
      return next(
        new AppError("This connection has already ended.", 409, {
          code: "INVALID_STATUS_TRANSITION",
        })
      );
    }

    connection.status = "Ended";
    connection.endedAt = new Date();
    connection.endedBy = req.user._id;
    await connection.save();

    const populated = await Connection.findById(connection._id)
      .populate("users", "-password -email")
      .lean();

    return res.json({
      success: true,
      message: "Connection ended.",
      connection: formatConnection(populated, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
};
