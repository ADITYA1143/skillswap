import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    skill: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    rating: {
      type: Number,
      required: [true, "Overall rating is required"],
      min: [1, "Rating must be between 1 and 5"],
      max: [5, "Rating must be between 1 and 5"],
    },
    teachingQuality: {
      type: Number,
      required: [true, "Teaching quality rating is required"],
      min: [1, "Teaching quality must be between 1 and 5"],
      max: [5, "Teaching quality must be between 1 and 5"],
    },
    communication: {
      type: Number,
      required: [true, "Communication rating is required"],
      min: [1, "Communication rating must be between 1 and 5"],
      max: [5, "Communication rating must be between 1 and 5"],
    },
    comment: {
      type: String,
      default: "",
      trim: true,
      maxlength: [600, "Feedback cannot exceed 600 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reviews for the same session by the same reviewer.
reviewSchema.index({ session: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ reviewedUser: 1, createdAt: -1 });

export default mongoose.model("Review", reviewSchema);
