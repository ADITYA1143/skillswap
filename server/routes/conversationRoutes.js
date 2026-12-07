import express from "express";
import {
  listConversations,
  startOrGetConversation,
} from "../controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", listConversations);
router.post("/", startOrGetConversation);

export default router;
