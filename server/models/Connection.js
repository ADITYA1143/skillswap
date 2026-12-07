import mongoose from "mongoose";

export const CONNECTION_STATUSES = ["Active", "Ended"];

const exchangedSkillEntrySchema = new mongoose.Schema(
  {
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
    skillName: {
      type: String,
      required: true,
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

const connectionSchema = new mongoose.Schema(
  {
    users: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 2,
        message: "A connection must have exactly 2 participants",
      },
    },
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SkillExchangeRequest",
      default: null,
    },
    exchangedSkills: {
      type: [exchangedSkillEntrySchema],
      default: [],
    },
    status: {
      type: String,
      enum: CONNECTION_STATUSES,
      default: "Active",
      index: true,
    },
    connectedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    endedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const buildPairKey = (userIdA, userIdB) => {
  return [String(userIdA), String(userIdB)].sort().join("_");
};

connectionSchema.index({ users: 1, status: 1 });

export default mongoose.model("Connection", connectionSchema);
