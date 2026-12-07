import express from "express";
import {
  addOfferedSkill,
  addWantedSkill,
  deleteOfferedSkill,
  deleteWantedSkill,
  exploreUsers,
  getMyProfile,
  getPublicUserProfile,
  getSkillCatalog,
  updateMyProfile,
  updateOfferedSkill,
  updateWantedSkill,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/skills/catalog", getSkillCatalog);

router.use(protect);

router.get("/explore", exploreUsers);
router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

router.post("/skills/offered", addOfferedSkill);
router.put("/skills/offered/:skillId", updateOfferedSkill);
router.delete("/skills/offered/:skillId", deleteOfferedSkill);

router.post("/skills/wanted", addWantedSkill);
router.put("/skills/wanted/:skillId", updateWantedSkill);
router.delete("/skills/wanted/:skillId", deleteWantedSkill);

router.get("/:id", getPublicUserProfile);

export default router;
