import express from "express";
import {
  getMatches,
  getMatchWithUser,
  getRecommendedMatches,
} from "../controllers/matchController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getMatches);
router.get("/recommendations", getRecommendedMatches);
router.get("/:userId", getMatchWithUser);

export default router;
