import express from "express";
import {
  endConnection,
  getConnectionById,
  listConnections,
} from "../controllers/connectionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", listConnections);
router.get("/:id", getConnectionById);
router.patch("/:id/end", endConnection);

export default router;
