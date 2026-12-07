import mongoose from "mongoose";

const lastMessageSchema = new mongoose.Schema(
  {
    text: { type: String, default: "", trim: true },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    sentAt: { type: Date, default: null },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 2,
        message: "A conversation must have exactly 2 participants",
      },
    },
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
    connection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Connection",
      default: null,
    },
    lastMessage: {
      type: lastMessageSchema,
      default: () => ({}),
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ participants: 1, lastMessageAt: -1 });

export default mongoose.model("Conversation", conversationSchema);
