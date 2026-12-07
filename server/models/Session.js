import mongoose from "mongoose";

export const SESSION_STATUSES = [
  "Proposed",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const sessionSchema = new mongoose.Schema(
  {
    connection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Connection",
      required: true,
      index: true,
    },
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
        message: "A session must have exactly 2 participants",
      },
    },
    proposer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Session title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    skill: {
      type: String,
      required: [true, "Skill being taught is required"],
      trim: true,
      maxlength: [60, "Skill cannot exceed 60 characters"],
    },
    scheduledAt: {
      type: Date,
      required: [true, "Session date and time are required"],
      index: true,
    },
    timezone: {
      type: String,
      default: "UTC",
      trim: true,
      maxlength: 80,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [15, "Minimum session duration is 15 minutes"],
      max: [240, "Maximum session duration is 240 minutes"],
      default: 60,
    },
    meetingLink: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Meeting link cannot exceed 500 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: SESSION_STATUSES,
      default: "Proposed",
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cancelReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ participants: 1, scheduledAt: 1 });
sessionSchema.index({ participants: 1, status: 1 });

export default mongoose.model("Session", sessionSchema);
