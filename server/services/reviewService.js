import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";

const validateStarScore = (value, fieldLabel) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    throw new AppError(
      `${fieldLabel} must be an integer between 1 and 5.`,
      400,
      { code: "VALIDATION_ERROR" }
    );
  }
  return num;
};

export const validateReviewCreation = ({
  session,
  reviewerId,
  rating,
  teachingQuality,
  communication,
  comment = "",
  existingReview = null,
}) => {
  if (!session) {
    throw new AppError("Learning session not found.", 404, {
      code: "SESSION_NOT_FOUND",
    });
  }

  const reviewer = String(reviewerId);
  const participants = (session.participants || []).map((p) =>
    String(p?._id || p)
  );
  if (!participants.includes(reviewer)) {
    throw new AppError(
      "Only actual participants of this session can leave a review.",
      403,
      { code: "FORBIDDEN" }
    );
  }

  if (session.status !== "Completed") {
    throw new AppError(
      "You can only review a session after it has been completed.",
      409,
      { code: "SESSION_NOT_COMPLETED" }
    );
  }

  if (existingReview) {
    throw new AppError(
      "You have already submitted a review for this session.",
      409,
      { code: "DUPLICATE_REVIEW" }
    );
  }

  const reviewedUserId = participants.find((id) => id !== reviewer);
  if (!reviewedUserId || reviewedUserId === reviewer) {
    throw new AppError("Invalid review recipient.", 400);
  }

  return {
    reviewedUserId,
    rating: validateStarScore(rating, "Overall rating"),
    teachingQuality: validateStarScore(teachingQuality, "Teaching quality"),
    communication: validateStarScore(communication, "Communication"),
    comment: typeof comment === "string" ? comment.trim().slice(0, 600) : "",
    skill: session.skill || "",
  };
};

export const computeReviewStats = (reviews = []) => {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      reviewCount: 0,
      averageRating: 0,
      avgTeachingQuality: 0,
      avgCommunication: 0,
    };
  }

  const count = reviews.length;
  const sumRating = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
  const sumTeaching = reviews.reduce(
    (acc, r) => acc + (r.teachingQuality || 0),
    0
  );
  const sumComm = reviews.reduce((acc, r) => acc + (r.communication || 0), 0);

  return {
    reviewCount: count,
    averageRating: Math.round((sumRating / count) * 10) / 10,
    avgTeachingQuality: Math.round((sumTeaching / count) * 10) / 10,
    avgCommunication: Math.round((sumComm / count) * 10) / 10,
  };
};

export const formatReview = (review) => {
  const reviewerObj =
    review.reviewer &&
    typeof review.reviewer === "object" &&
    review.reviewer.name
      ? formatPublicUser(review.reviewer)
      : { id: String(review.reviewer) };

  return {
    id: String(review._id),
    _id: String(review._id),
    sessionId: String(review.session),
    reviewer: reviewerObj,
    reviewedUserId: String(review.reviewedUser?._id || review.reviewedUser),
    skill: review.skill || "",
    rating: review.rating,
    teachingQuality: review.teachingQuality,
    communication: review.communication,
    comment: review.comment || "",
    createdAt: review.createdAt,
  };
};
