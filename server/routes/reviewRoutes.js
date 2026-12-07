import express from "express";
import {
  getMyReviews,
  getReviewsForUser,
  submitReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", submitReview);
router.get("/me", getMyReviews);
router.get("/user/:userId", getReviewsForUser);

export default router;
