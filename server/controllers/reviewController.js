import mongoose from "mongoose";
import Review from "../models/Review.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import {
  computeReviewStats,
  formatReview,
  validateReviewCreation,
} from "../services/reviewService.js";
import { notifySafely } from "../services/notificationService.js";

// POST /api/reviews
export const submitReview = async (req, res, next) => {
  try {
    const {
      sessionId,
      rating,
      teachingQuality,
      communication,
      comment = "",
    } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return next(
        new AppError("Invalid session ID.", 400, { code: "INVALID_ID" })
      );
    }

    const reviewerId = req.user._id;
    const [session, existingReview] = await Promise.all([
      Session.findById(sessionId).lean(),
      Review.findOne({ session: sessionId, reviewer: reviewerId }).lean(),
    ]);

    const validated = validateReviewCreation({
      session,
      reviewerId,
      rating,
      teachingQuality,
      communication,
      comment,
      existingReview,
    });

    const created = await Review.create({
      session: session._id,
      reviewer: reviewerId,
      reviewedUser: validated.reviewedUserId,
      skill: validated.skill,
      rating: validated.rating,
      teachingQuality: validated.teachingQuality,
      communication: validated.communication,
      comment: validated.comment,
    });

    const allReviews = await Review.find({
      reviewedUser: validated.reviewedUserId,
    }).lean();
    const stats = computeReviewStats(allReviews);

    await User.findByIdAndUpdate(validated.reviewedUserId, {
      averageRating: stats.averageRating,
      reviewCount: stats.reviewCount,
    });

    const populated = await Review.findById(created._id)
      .populate("reviewer", "-password -email")
      .lean();

    await notifySafely({
      recipientId: validated.reviewedUserId,
      actorId: reviewerId,
      type: "review_received",
      title: "New Session Review",
      message: `${req.user.name} left a ${validated.rating}/5 review for "${session.title}".`,
      link: "/profile",
      resourceId: created._id,
      io: req.app.get("io"),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted! Thank you for your feedback.",
      review: formatReview(populated),
      stats,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/reviews/user/:userId
export const getReviewsForUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(
        new AppError("Invalid user ID.", 400, { code: "INVALID_ID" })
      );
    }

    const reviews = await Review.find({ reviewedUser: userId })
      .populate("reviewer", "-password -email")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      stats: computeReviewStats(reviews),
      reviews: reviews.map(formatReview),
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/reviews/me
export const getMyReviews = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [received, given] = await Promise.all([
      Review.find({ reviewedUser: userId })
        .populate("reviewer", "-password -email")
        .sort({ createdAt: -1 })
        .lean(),
      Review.find({ reviewer: userId })
        .populate("reviewer", "-password -email")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.json({
      success: true,
      stats: computeReviewStats(received),
      received: received.map(formatReview),
      given: given.map(formatReview),
    });
  } catch (err) {
    return next(err);
  }
};
