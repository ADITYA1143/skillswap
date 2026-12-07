import { evaluateUserMatch } from "./matchingService.js";
import { formatPublicUser } from "../utils/profileUtils.js";

/**
 * Evaluates, filters, sorts, and paginates users for the Explore page.
 */
export const buildExploreResults = (
  currentUser,
  candidates = [],
  {
    search = "",
    category = "",
    proficiency = "",
    matchType = "all",
    sortBy = "compatibility",
    page = 1,
    limit = 9,
    statusMap = new Map(),
  } = {}
) => {
  const currentId = String(currentUser?._id || currentUser?.id || "");
  const query = search.trim().toLowerCase();
  const catLower = category.trim().toLowerCase();
  const profLower = proficiency.trim().toLowerCase();

  const items = [];

  for (const candidate of candidates) {
    const candidateId = String(candidate?._id || candidate?.id || "");
    if (!candidateId || candidateId === currentId) continue;

    const publicUser = formatPublicUser(candidate);

    if (query) {
      const inName = publicUser.name?.toLowerCase().includes(query);
      const inBio = publicUser.bio?.toLowerCase().includes(query);
      const inOffered = publicUser.skillsOffered.some((s) =>
        s.name?.toLowerCase().includes(query)
      );
      const inWanted = publicUser.skillsWanted.some((s) =>
        s.name?.toLowerCase().includes(query)
      );
      if (!inName && !inBio && !inOffered && !inWanted) continue;
    }

    if (catLower) {
      const hasCategory =
        publicUser.skillsOffered.some(
          (s) => s.category?.toLowerCase() === catLower
        ) ||
        publicUser.skillsWanted.some(
          (s) => s.category?.toLowerCase() === catLower
        );
      if (!hasCategory) continue;
    }

    if (profLower) {
      const matchesExperience =
        publicUser.experienceLevel?.toLowerCase() === profLower;
      const matchesSkillProficiency = publicUser.skillsOffered.some(
        (s) => s.proficiency?.toLowerCase() === profLower
      );
      if (!matchesExperience && !matchesSkillProficiency) continue;
    }

    const connectionStatus = statusMap.get(candidateId) || "none";
    const match = evaluateUserMatch(currentUser, candidate, {
      connectionStatus,
    });

    if (matchType === "mutual" && !match.isMutual) continue;
    if (
      matchType === "mentorship" &&
      (match.isMutual || match.matchType === "none")
    ) {
      continue;
    }

    items.push({
      user: publicUser,
      matchType: match.matchType,
      isMutual: match.isMutual,
      compatibilityScore: match.compatibilityScore,
      learningCompatibility: match.learningCompatibility,
      teachingCompatibility: match.teachingCompatibility,
      skillsTheyCanTeachMe: match.skillsTheyCanTeachMe,
      skillsICanTeachThem: match.skillsICanTeachThem,
      explanation: match.explanation,
      connectionStatus,
    });
  }

  items.sort((a, b) => {
    if (sortBy === "rating") {
      if ((b.user.averageRating || 0) !== (a.user.averageRating || 0)) {
        return (b.user.averageRating || 0) - (a.user.averageRating || 0);
      }
      return b.compatibilityScore - a.compatibilityScore;
    }

    if (sortBy === "recent") {
      const tB = new Date(b.user.createdAt || 0).getTime();
      const tA = new Date(a.user.createdAt || 0).getTime();
      return tB - tA;
    }

    // Compatibility sort: mutual first, then compatibilityScore, then rating
    if (a.isMutual !== b.isMutual) {
      return a.isMutual ? -1 : 1;
    }
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    return (b.user.averageRating || 0) - (a.user.averageRating || 0);
  });

  const safeLimit = Math.min(Math.max(Number(limit) || 9, 1), 24);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const start = (safePage - 1) * safeLimit;

  return {
    users: items.slice(start, start + safeLimit),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    },
  };
};
