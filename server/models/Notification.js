import mongoose from "mongoose";

export const NOTIFICATION_TYPES = [
  "request_received",
  "request_accepted",
  "request_rejected",
  "new_message",
  "session_proposed",
  "session_confirmed",
  "session_completed",
  "session_cancelled",
  "session_reminder",
  "review_received",
];

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    link: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    resourceId: {
      type: String,
      default: "",
      trim: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1, resourceId: 1 });

export default mongoose.model("Notification", notificationSchema);
