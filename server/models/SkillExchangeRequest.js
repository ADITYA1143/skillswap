import mongoose from "mongoose";
import { normalizeSkillName } from "../utils/skillCatalog.js";

export const REQUEST_STATUSES = [
  "Pending",
  "Accepted",
  "Rejected",
  "Cancelled",
];

const requestSkillSnapshotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    normalizedName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Other",
      trim: true,
    },
  },
  { _id: false }
);

const skillExchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    offeredSkill: {
      type: requestSkillSnapshotSchema,
      required: true,
    },
    requestedSkill: {
      type: requestSkillSnapshotSchema,
      required: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Message cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: "Pending",
      index: true,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

skillExchangeRequestSchema.pre("validate", function normalizeSnapshots() {
  if (this.offeredSkill?.name) {
    this.offeredSkill.name = this.offeredSkill.name.trim().replace(/\s+/g, " ");
    this.offeredSkill.normalizedName = normalizeSkillName(
      this.offeredSkill.name
    );
  }
  if (this.requestedSkill?.name) {
    this.requestedSkill.name = this.requestedSkill.name
      .trim()
      .replace(/\s+/g, " ");
    this.requestedSkill.normalizedName = normalizeSkillName(
      this.requestedSkill.name
    );
  }
});

// Prevent duplicate concurrent pending requests from the same sender to receiver.
skillExchangeRequestSchema.index(
  { sender: 1, receiver: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "Pending" },
  }
);
skillExchangeRequestSchema.index({ receiver: 1, status: 1, createdAt: -1 });
skillExchangeRequestSchema.index({ sender: 1, status: 1, createdAt: -1 });

export default mongoose.model(
  "SkillExchangeRequest",
  skillExchangeRequestSchema
);
