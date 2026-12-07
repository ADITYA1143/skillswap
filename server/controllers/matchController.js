import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import SkillExchangeRequest from "../models/SkillExchangeRequest.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { computeProfileCompletion } from "../utils/profileUtils.js";
import {
  computeMatchesForUser,
  evaluateUserMatch,
} from "../services/matchingService.js";
import { buildRelationshipStatusMap } from "../services/requestService.js";

const fetchCandidateUsers = async (currentUserId) => {
  return User.find({
    _id: { $ne: currentUserId },
    $or: [
      { "skillsOffered.0": { $exists: true } },
      { "skillsWanted.0": { $exists: true } },
    ],
  })
    .select("-password -email")
    .lean();
};

// GET /api/matches
export const getMatches = async (req, res, next) => {
  try {
    const profileCompletion = computeProfileCompletion(req.user);
    const hasSkills =
      (req.user.skillsOffered?.length || 0) > 0 ||
      (req.user.skillsWanted?.length || 0) > 0;

    if (!hasSkills) {
      return res.json({
        success: true,
        profileReady: false,
        profileCompletion,
        summary: { totalMatches: 0, mutualCount: 0, mentorshipCount: 0 },
        mutualMatches: [],
        mentorshipOpportunities: [],
      });
    }

    const [candidates, statusMap] = await Promise.all([
      fetchCandidateUsers(req.user._id),
      buildRelationshipStatusMap({
        userId: req.user._id,
        ConnectionModel: Connection,
        RequestModel: SkillExchangeRequest,
      }),
    ]);
    const { type, category, search, experienceLevel, minScore, sortBy } =
      req.query;

    const result = computeMatchesForUser(req.user, candidates, {
      statusMap,
      filters: {
        type: type || "all",
        category: category || "",
        search: search || "",
        experienceLevel: experienceLevel || "",
        minScore: Number(minScore) || 0,
        sortBy: sortBy || "compatibility",
      },
    });

    return res.json({
      success: true,
      profileReady: Boolean(req.user.profileCompleted || hasSkills),
      profileCompletion,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/matches/recommendations
export const getRecommendedMatches = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 3, 1), 12);
    const hasSkills =
      (req.user.skillsOffered?.length || 0) > 0 ||
      (req.user.skillsWanted?.length || 0) > 0;

    if (!hasSkills) {
      return res.json({
        success: true,
        profileReady: false,
        summary: { totalMatches: 0, mutualCount: 0, mentorshipCount: 0 },
        recommendations: [],
      });
    }

    const [candidates, statusMap] = await Promise.all([
      fetchCandidateUsers(req.user._id),
      buildRelationshipStatusMap({
        userId: req.user._id,
        ConnectionModel: Connection,
        RequestModel: SkillExchangeRequest,
      }),
    ]);
    const { mutualMatches, mentorshipOpportunities, summary } =
      computeMatchesForUser(req.user, candidates, { statusMap });

    const prioritized = [...mutualMatches, ...mentorshipOpportunities].slice(
      0,
      limit
    );

    return res.json({
      success: true,
      profileReady: true,
      summary,
      recommendations: prioritized,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/matches/:userId
export const getMatchWithUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(new AppError("Invalid user ID", 400, { code: "INVALID_ID" }));
    }

    if (String(req.user._id) === String(userId)) {
      return next(
        new AppError("Cannot compute match with yourself", 400, {
          code: "SELF_MATCH",
        })
      );
    }

    const [candidate, statusMap] = await Promise.all([
      User.findById(userId).select("-password -email").lean(),
      buildRelationshipStatusMap({
        userId: req.user._id,
        ConnectionModel: Connection,
        RequestModel: SkillExchangeRequest,
      }),
    ]);
    if (!candidate) {
      return next(
        new AppError("User not found", 404, { code: "USER_NOT_FOUND" })
      );
    }

    const match = evaluateUserMatch(req.user, candidate, {
      connectionStatus: statusMap.get(String(candidate._id)) || "none",
    });
    return res.json({
      success: true,
      match,
    });
  } catch (err) {
    return next(err);
  }
};
