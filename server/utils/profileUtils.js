/**
 * Computes profile completion percentage, boolean status, and remaining steps.
 */
export const computeProfileCompletion = (user) => {
  const hasBio = Boolean(user?.bio?.trim());
  const hasAcademic = Boolean(
    user?.education?.trim() || user?.institution?.trim()
  );
  const hasBasicInfo = hasBio && hasAcademic;

  const hasLearningPrefs =
    Array.isArray(user?.learningPreferences) &&
    user.learningPreferences.length > 0;
  const hasPreferences = Boolean(
    user?.experienceLevel && user?.availability?.trim() && hasLearningPrefs
  );

  const hasOffered =
    Array.isArray(user?.skillsOffered) && user.skillsOffered.length > 0;
  const hasWanted =
    Array.isArray(user?.skillsWanted) && user.skillsWanted.length > 0;

  const checks = [
    { key: "basicInfo", label: "Add bio & education", completed: hasBasicInfo },
    {
      key: "preferences",
      label: "Set availability & learning preferences",
      completed: hasPreferences,
    },
    {
      key: "skillsOffered",
      label: "Add at least 1 skill you can teach",
      completed: hasOffered,
    },
    {
      key: "skillsWanted",
      label: "Add at least 1 skill you want to learn",
      completed: hasWanted,
    },
  ];

  const completedCount = checks.filter((c) => c.completed).length;
  const percentage = Math.round((completedCount / checks.length) * 100);
  const profileCompleted = hasBasicInfo && hasOffered && hasWanted;

  return {
    percentage,
    profileCompleted,
    missingSteps: checks.filter((c) => !c.completed).map((c) => c.label),
    checks,
  };
};

/**
 * Maps a User document into a safe private representation (for /auth/me & profile edits).
 */
export const formatPrivateUser = (user) => {
  if (!user) return null;
  const completion = computeProfileCompletion(user);

  return {
    id: user._id?.toString ? user._id.toString() : user.id,
    _id: user._id?.toString ? user._id.toString() : user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || "",
    bio: user.bio || "",
    education: user.education || "",
    institution: user.institution || "",
    location: user.location || "",
    skillsOffered: user.skillsOffered || [],
    skillsWanted: user.skillsWanted || [],
    experienceLevel: user.experienceLevel || "Beginner",
    learningPreferences: user.learningPreferences || [],
    availability: user.availability || "Flexible",
    averageRating: user.averageRating || 0,
    reviewCount: user.reviewCount || 0,
    completedSessions: user.completedSessions || 0,
    profileCompleted: Boolean(user.profileCompleted ?? completion.profileCompleted),
    profileCompletion: completion,
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null,
  };
};

/**
 * Maps a User document into a safe public profile (omits email and private fields).
 */
export const formatPublicUser = (user) => {
  if (!user) return null;
  const completion = computeProfileCompletion(user);

  return {
    id: user._id?.toString ? user._id.toString() : user.id,
    _id: user._id?.toString ? user._id.toString() : user._id,
    name: user.name,
    avatar: user.avatar || "",
    bio: user.bio || "",
    education: user.education || "",
    institution: user.institution || "",
    location: user.location || "",
    skillsOffered: user.skillsOffered || [],
    skillsWanted: user.skillsWanted || [],
    experienceLevel: user.experienceLevel || "Beginner",
    learningPreferences: user.learningPreferences || [],
    availability: user.availability || "Flexible",
    averageRating: user.averageRating || 0,
    reviewCount: user.reviewCount || 0,
    completedSessions: user.completedSessions || 0,
    profileCompleted: Boolean(user.profileCompleted ?? completion.profileCompleted),
    createdAt: user.createdAt || null,
  };
};
