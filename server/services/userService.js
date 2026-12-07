import AppError from "../utils/AppError.js";
import { computeProfileCompletion } from "../utils/profileUtils.js";
import {
  validateOfferedSkillInput,
  validateProfileUpdate,
  validateWantedSkillInput,
} from "../utils/validators.js";

const syncCompletionFlag = (user) => {
  const { profileCompleted } = computeProfileCompletion(user);
  user.profileCompleted = profileCompleted;
};

export const applyProfileUpdates = (user, payload) => {
  const { isValid, errors, sanitized } = validateProfileUpdate(payload);
  if (!isValid) {
    throw new AppError("Please fix the profile validation errors.", 400, {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  Object.assign(user, sanitized);
  syncCompletionFlag(user);
  return user;
};

export const addOfferedSkillToUser = (user, payload) => {
  const { isValid, errors, sanitized } = validateOfferedSkillInput(payload);
  if (!isValid) {
    throw new AppError("Please fix the skill details.", 400, {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  const duplicate = user.skillsOffered.some(
    (skill) => skill.normalizedName === sanitized.normalizedName
  );
  if (duplicate) {
    throw new AppError(
      `"${sanitized.name}" is already in your offered skills.`,
      409,
      { code: "DUPLICATE_SKILL" }
    );
  }

  user.skillsOffered.push(sanitized);
  syncCompletionFlag(user);
  return user;
};

export const updateOfferedSkillOnUser = (user, skillId, payload) => {
  const skill = user.skillsOffered.id
    ? user.skillsOffered.id(skillId)
    : user.skillsOffered.find((item) => String(item._id) === String(skillId));

  if (!skill) {
    throw new AppError("Offered skill not found.", 404, {
      code: "SKILL_NOT_FOUND",
    });
  }

  const { isValid, errors, sanitized } = validateOfferedSkillInput(payload);
  if (!isValid) {
    throw new AppError("Please fix the skill details.", 400, {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  const duplicate = user.skillsOffered.some(
    (item) =>
      String(item._id) !== String(skillId) &&
      item.normalizedName === sanitized.normalizedName
  );
  if (duplicate) {
    throw new AppError(
      `"${sanitized.name}" is already in your offered skills.`,
      409,
      { code: "DUPLICATE_SKILL" }
    );
  }

  skill.name = sanitized.name;
  skill.normalizedName = sanitized.normalizedName;
  skill.category = sanitized.category;
  skill.proficiency = sanitized.proficiency;
  skill.description = sanitized.description;
  syncCompletionFlag(user);
  return user;
};

export const removeOfferedSkillFromUser = (user, skillId) => {
  const index = user.skillsOffered.findIndex(
    (item) => String(item._id) === String(skillId)
  );
  if (index === -1) {
    throw new AppError("Offered skill not found.", 404, {
      code: "SKILL_NOT_FOUND",
    });
  }

  user.skillsOffered.splice(index, 1);
  syncCompletionFlag(user);
  return user;
};

export const addWantedSkillToUser = (user, payload) => {
  const { isValid, errors, sanitized } = validateWantedSkillInput(payload);
  if (!isValid) {
    throw new AppError("Please fix the wanted skill details.", 400, {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  const duplicate = user.skillsWanted.some(
    (skill) => skill.normalizedName === sanitized.normalizedName
  );
  if (duplicate) {
    throw new AppError(
      `"${sanitized.name}" is already in your wanted skills.`,
      409,
      { code: "DUPLICATE_SKILL" }
    );
  }

  user.skillsWanted.push(sanitized);
  syncCompletionFlag(user);
  return user;
};

export const updateWantedSkillOnUser = (user, skillId, payload) => {
  const skill = user.skillsWanted.id
    ? user.skillsWanted.id(skillId)
    : user.skillsWanted.find((item) => String(item._id) === String(skillId));

  if (!skill) {
    throw new AppError("Wanted skill not found.", 404, {
      code: "SKILL_NOT_FOUND",
    });
  }

  const { isValid, errors, sanitized } = validateWantedSkillInput(payload);
  if (!isValid) {
    throw new AppError("Please fix the wanted skill details.", 400, {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  const duplicate = user.skillsWanted.some(
    (item) =>
      String(item._id) !== String(skillId) &&
      item.normalizedName === sanitized.normalizedName
  );
  if (duplicate) {
    throw new AppError(
      `"${sanitized.name}" is already in your wanted skills.`,
      409,
      { code: "DUPLICATE_SKILL" }
    );
  }

  skill.name = sanitized.name;
  skill.normalizedName = sanitized.normalizedName;
  skill.category = sanitized.category;
  skill.currentLevel = sanitized.currentLevel;
  skill.learningGoal = sanitized.learningGoal;
  syncCompletionFlag(user);
  return user;
};

export const removeWantedSkillFromUser = (user, skillId) => {
  const index = user.skillsWanted.findIndex(
    (item) => String(item._id) === String(skillId)
  );
  if (index === -1) {
    throw new AppError("Wanted skill not found.", 404, {
      code: "SKILL_NOT_FOUND",
    });
  }

  user.skillsWanted.splice(index, 1);
  syncCompletionFlag(user);
  return user;
};
