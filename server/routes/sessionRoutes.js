import express from "express";
import {
  acceptSession,
  cancelSession,
  completeSession,
  listSessions,
  proposeSession,
  rescheduleSession,
} from "../controllers/sessionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", listSessions);
router.post("/", proposeSession);
router.patch("/:id/accept", acceptSession);
router.patch("/:id/reschedule", rescheduleSession);
router.patch("/:id/complete", completeSession);
router.patch("/:id/cancel", cancelSession);

export default router;
