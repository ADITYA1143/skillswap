import express from "express";
import {
  acceptRequest,
  cancelRequest,
  listRequests,
  rejectRequest,
  sendSkillRequest,
} from "../controllers/requestController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", listRequests);
router.post("/", sendSkillRequest);
router.patch("/:id/accept", acceptRequest);
router.patch("/:id/reject", rejectRequest);
router.patch("/:id/cancel", cancelRequest);

export default router;
