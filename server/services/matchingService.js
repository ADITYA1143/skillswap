import { formatPublicUser } from "../utils/profileUtils.js";
import { normalizeSkillName } from "../utils/skillCatalog.js";

/**
 * Deduplicates a user's skill list by normalized skill name so repeated
 * entries can never inflate compatibility scores.
 */
const buildUniqueSkillMap = (skills = []) => {
  const map = new Map();
  if (!Array.isArray(skills)) return map;

  for (const skill of skills) {
    const normalized =
      skill?.normalizedName || normalizeSkillName(skill?.name || "");
    if (!normalized || map.has(normalized)) continue;
    map.set(normalized, {
      name: skill.name?.trim() || normalized,
      normalizedName: normalized,
      category: skill.category || "Other",
      proficiency: skill.proficiency || skill.currentLevel || "",
    });
  }
  return map;
};

/**
 * Computes an explainable match object between `currentUser` and `candidate`.
 *
 * Scoring formula:
 * - Learning Compatibility = (wanted skills offered by candidate / my total wanted skills) * 100
 * - Teaching Compatibility = (candidate's wanted skills I offer / candidate's total wanted skills) * 100
 * - Mutual Match requires >= 1 complementary skill in BOTH directions:
 *   Mutual Match Score = (Learning Compatibility + Teaching Compatibility) / 2
 */
export const evaluateUserMatch = (
  currentUser,
  candidate,
  { connectionStatus = "none" } = {}
) => {
  const myOffered = buildUniqueSkillMap(currentUser?.skillsOffered);
  const myWanted = buildUniqueSkillMap(currentUser?.skillsWanted);
  const theirOffered = buildUniqueSkillMap(candidate?.skillsOffered);
  const theirWanted = buildUniqueSkillMap(candidate?.skillsWanted);

  const skillsTheyCanTeachMe = [];
  for (const [normKey] of myWanted.entries()) {
    if (theirOffered.has(normKey)) {
      skillsTheyCanTeachMe.push(theirOffered.get(normKey));
    }
  }

  const skillsICanTeachThem = [];
  for (const [normKey] of theirWanted.entries()) {
    if (myOffered.has(normKey)) {
      skillsICanTeachThem.push(myOffered.get(normKey));
    }
  }

  const learningCompatibility =
    myWanted.size > 0
      ? Math.round((skillsTheyCanTeachMe.length / myWanted.size) * 100)
      : 0;

  const teachingCompatibility =
    theirWanted.size > 0
      ? Math.round((skillsICanTeachThem.length / theirWanted.size) * 100)
      : 0;

  const isMutual =
    skillsTheyCanTeachMe.length > 0 && skillsICanTeachThem.length > 0;

  let matchType = "none";
  let compatibilityScore = 0;

  if (isMutual) {
    matchType = "mutual";
    compatibilityScore = Math.round(
      (learningCompatibility + teachingCompatibility) / 2
    );
  } else if (skillsTheyCanTeachMe.length > 0) {
    matchType = "mentorship_for_me";
    compatibilityScore = learningCompatibility;
  } else if (skillsICanTeachThem.length > 0) {
    matchType = "i_can_mentor";
    compatibilityScore = teachingCompatibility;
  }

  const teachMeNames = skillsTheyCanTeachMe.map((s) => s.name).join(", ");
  const teachThemNames = skillsICanTeachThem.map((s) => s.name).join(", ");
  const firstName = candidate?.name?.split(" ")[0] || "This peer";

  let explanation = "No overlapping skills found yet.";
  if (matchType === "mutual") {
    explanation = `Mutual swap: ${firstName} can teach you ${teachMeNames}, and you can teach ${teachThemNames}.`;
  } else if (matchType === "mentorship_for_me") {
    explanation = `Mentorship opportunity: ${firstName} offers ${teachMeNames} that you want to learn.`;
  } else if (matchType === "i_can_mentor") {
    explanation = `Teaching opportunity: ${firstName} wants to learn ${teachThemNames} that you offer.`;
  }

  return {
    user: formatPublicUser(candidate),
    matchType,
    isMutual,
    compatibilityScore,
    learningCompatibility,
    teachingCompatibility,
    skillsTheyCanTeachMe,
    skillsICanTeachThem,
    explanation,
    connectionStatus,
  };
};

const matchesFilters = (match, filters = {}) => {
  const {
    type = "all",
    category = "",
    search = "",
    experienceLevel = "",
    minScore = 0,
  } = filters;

  if (match.matchType === "none") return false;
  if (type === "mutual" && !match.isMutual) return false;
  if (type === "mentorship" && match.isMutual) return false;

  if (Number(minScore) > 0 && match.compatibilityScore < Number(minScore)) {
    return false;
  }

  if (
    experienceLevel &&
    match.user.experienceLevel?.toLowerCase() !== experienceLevel.toLowerCase()
  ) {
    return false;
  }

  if (category) {
    const catLower = category.toLowerCase();
    const hasCategoryMatch =
      match.skillsTheyCanTeachMe.some(
        (s) => s.category?.toLowerCase() === catLower
      ) ||
      match.skillsICanTeachThem.some(
        (s) => s.category?.toLowerCase() === catLower
      ) ||
      match.user.skillsOffered.some(
        (s) => s.category?.toLowerCase() === catLower
      );
    if (!hasCategoryMatch) return false;
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    const inName = match.user.name?.toLowerCase().includes(q);
    const inBio = match.user.bio?.toLowerCase().includes(q);
    const inOffered = match.user.skillsOffered.some((s) =>
      s.name?.toLowerCase().includes(q)
    );
    const inWanted = match.user.skillsWanted.some((s) =>
      s.name?.toLowerCase().includes(q)
    );
    if (!inName && !inBio && !inOffered && !inWanted) return false;
  }

  return true;
};

const sortMatches = (matches, sortBy = "compatibility") => {
  return [...matches].sort((a, b) => {
    if (sortBy === "rating") {
      if (b.user.averageRating !== a.user.averageRating) {
        return b.user.averageRating - a.user.averageRating;
      }
      return b.compatibilityScore - a.compatibilityScore;
    }

    if (sortBy === "recent") {
      const timeB = new Date(b.user.createdAt || 0).getTime();
      const timeA = new Date(a.user.createdAt || 0).getTime();
      return timeB - timeA;
    }

    // Default: compatibility score descending, then total shared skills, then rating
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    const overlapB =
      b.skillsTheyCanTeachMe.length + b.skillsICanTeachThem.length;
    const overlapA =
      a.skillsTheyCanTeachMe.length + a.skillsICanTeachThem.length;
    if (overlapB !== overlapA) {
      return overlapB - overlapA;
    }
    return (b.user.averageRating || 0) - (a.user.averageRating || 0);
  });
};

/**
 * Computes, filters, and ranks all matches for `currentUser` across `candidates`.
 * Keeps mutual exchanges strictly separated from one-directional mentorship matches.
 */
export const computeMatchesForUser = (
  currentUser,
  candidates = [],
  { filters = {}, statusMap = new Map() } = {}
) => {
  const currentId = String(currentUser?._id || currentUser?.id || "");
  const evaluated = [];

  for (const candidate of candidates) {
    const candidateId = String(candidate?._id || candidate?.id || "");
    if (!candidateId || candidateId === currentId) continue;

    const status = statusMap.get(candidateId) || "none";
    const match = evaluateUserMatch(currentUser, candidate, {
      connectionStatus: status,
    });

    if (matchesFilters(match, filters)) {
      evaluated.push(match);
    }
  }

  const sortBy = filters.sortBy || "compatibility";
  const mutualMatches = sortMatches(
    evaluated.filter((m) => m.isMutual),
    sortBy
  );
  const mentorshipOpportunities = sortMatches(
    evaluated.filter((m) => !m.isMutual),
    sortBy
  );

  return {
    mutualMatches,
    mentorshipOpportunities,
    summary: {
      totalMatches: mutualMatches.length + mentorshipOpportunities.length,
      mutualCount: mutualMatches.length,
      mentorshipCount: mentorshipOpportunities.length,
    },
  };
};
