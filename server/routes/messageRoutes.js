import express from "express";
import {
  getMessages,
  sendMessageRest,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/:conversationId", getMessages);
router.post("/:conversationId", sendMessageRest);

export default router;
