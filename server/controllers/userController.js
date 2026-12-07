import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import SkillExchangeRequest from "../models/SkillExchangeRequest.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { formatPrivateUser, formatPublicUser } from "../utils/profileUtils.js";
import { buildExploreResults } from "../services/exploreService.js";
import { buildRelationshipStatusMap } from "../services/requestService.js";
import {
  AVAILABILITY_OPTIONS,
  COMMON_SKILLS,
  EXPERIENCE_LEVELS,
  LEARNING_PREFERENCE_OPTIONS,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  WANTED_LEVELS,
} from "../utils/skillCatalog.js";
import {
  addOfferedSkillToUser,
  addWantedSkillToUser,
  applyProfileUpdates,
  removeOfferedSkillFromUser,
  removeWantedSkillFromUser,
  updateOfferedSkillOnUser,
  updateWantedSkillOnUser,
} from "../services/userService.js";

// GET /api/users/skills/catalog
export const getSkillCatalog = (_req, res) => {
  res.json({
    success: true,
    catalog: {
      categories: SKILL_CATEGORIES,
      proficiencyLevels: PROFICIENCY_LEVELS,
      wantedLevels: WANTED_LEVELS,
      experienceLevels: EXPERIENCE_LEVELS,
      availabilityOptions: AVAILABILITY_OPTIONS,
      learningPreferenceOptions: LEARNING_PREFERENCE_OPTIONS,
      commonSkills: COMMON_SKILLS,
    },
  });
};

// GET /api/users/profile
export const getMyProfile = async (req, res) => {
  res.json({
    success: true,
    user: formatPrivateUser(req.user),
  });
};

// PUT /api/users/profile
export const updateMyProfile = async (req, res, next) => {
  try {
    applyProfileUpdates(req.user, req.body || {});
    await req.user.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/skills/offered
export const addOfferedSkill = async (req, res, next) => {
  try {
    addOfferedSkillToUser(req.user, req.body || {});
    await req.user.save();

    res.status(201).json({
      success: true,
      message: "Offered skill added",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/skills/offered/:skillId
export const updateOfferedSkill = async (req, res, next) => {
  try {
    updateOfferedSkillOnUser(req.user, req.params.skillId, req.body || {});
    await req.user.save();

    res.json({
      success: true,
      message: "Offered skill updated",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/skills/offered/:skillId
export const deleteOfferedSkill = async (req, res, next) => {
  try {
    removeOfferedSkillFromUser(req.user, req.params.skillId);
    await req.user.save();

    res.json({
      success: true,
      message: "Offered skill removed",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/skills/wanted
export const addWantedSkill = async (req, res, next) => {
  try {
    addWantedSkillToUser(req.user, req.body || {});
    await req.user.save();

    res.status(201).json({
      success: true,
      message: "Wanted skill added",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/skills/wanted/:skillId
export const updateWantedSkill = async (req, res, next) => {
  try {
    updateWantedSkillOnUser(req.user, req.params.skillId, req.body || {});
    await req.user.save();

    res.json({
      success: true,
      message: "Wanted skill updated",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/skills/wanted/:skillId
export const deleteWantedSkill = async (req, res, next) => {
  try {
    removeWantedSkillFromUser(req.user, req.params.skillId);
    await req.user.save();

    res.json({
      success: true,
      message: "Wanted skill removed",
      user: formatPrivateUser(req.user),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/explore
export const exploreUsers = async (req, res, next) => {
  try {
    const {
      search = "",
      category = "",
      proficiency = "",
      matchType = "all",
      sortBy = "compatibility",
      page = 1,
      limit = 9,
    } = req.query;

    const [candidates, statusMap] = await Promise.all([
      User.find({ _id: { $ne: req.user._id } })
        .select("-password -email")
        .lean(),
      buildRelationshipStatusMap({
        userId: req.user._id,
        ConnectionModel: Connection,
        RequestModel: SkillExchangeRequest,
      }),
    ]);

    const result = buildExploreResults(req.user, candidates, {
      search,
      category,
      proficiency,
      matchType,
      sortBy,
      page,
      limit,
      statusMap,
    });

    return res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/users/:id
export const getPublicUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid user ID", 400, { code: "INVALID_ID" }));
    }

    const targetUser = await User.findById(id).select("-password -email");
    if (!targetUser) {
      return next(new AppError("User not found", 404, { code: "USER_NOT_FOUND" }));
    }

    return res.json({
      success: true,
      user: formatPublicUser(targetUser),
    });
  } catch (err) {
    return next(err);
  }
};
