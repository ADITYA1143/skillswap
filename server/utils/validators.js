import {
  EXPERIENCE_LEVELS,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  WANTED_LEVELS,
  normalizeSkillName,
} from "./skillCatalog.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

export const isValidEmail = (email) => EMAIL_REGEX.test(normalizeEmail(email));

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Validates password strength:
 * - At least 8 characters (max 128)
 * - At least one lowercase letter, one uppercase letter, and one digit
 */
export const validatePasswordStrength = (password) => {
  if (typeof password !== "string") {
    return "Password is required";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long";
  }
  if (password.length > 128) {
    return "Password must not exceed 128 characters";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter";
  }
  if (!/\d/.test(password)) {
    return "Password must include at least one number";
  }
  return null;
};

export const validateRegisterInput = ({ name, email, password }) => {
  const errors = {};
  const trimmedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = normalizeEmail(email);

  if (!trimmedName || trimmedName.length < 2) {
    errors.name = "Full name must be at least 2 characters";
  } else if (trimmedName.length > 80) {
    errors.name = "Full name must not exceed 80 characters";
  }

  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    errors.email = "Please provide a valid email address";
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: trimmedName,
      email: normalizedEmail,
      password,
    },
  };
};

export const validateLoginInput = ({ email, password }) => {
  const errors = {};
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    errors.email = "Please provide a valid email address";
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      email: normalizedEmail,
      password,
    },
  };
};

export const validateProfileUpdate = (payload = {}) => {
  const errors = {};
  const sanitized = {};

  if (payload.name !== undefined) {
    const trimmed = typeof payload.name === "string" ? payload.name.trim() : "";
    if (trimmed.length < 2 || trimmed.length > 80) {
      errors.name = "Full name must be between 2 and 80 characters";
    } else {
      sanitized.name = trimmed;
    }
  }

  if (payload.avatar !== undefined) {
    const avatar =
      typeof payload.avatar === "string" ? payload.avatar.trim() : "";
    if (avatar.length > 500 || !isValidHttpUrl(avatar)) {
      errors.avatar = "Avatar must be a valid http(s) URL";
    } else {
      sanitized.avatar = avatar;
    }
  }

  if (payload.bio !== undefined) {
    const bio = typeof payload.bio === "string" ? payload.bio.trim() : "";
    if (bio.length > 500) {
      errors.bio = "Bio cannot exceed 500 characters";
    } else {
      sanitized.bio = bio;
    }
  }

  if (payload.education !== undefined) {
    const education =
      typeof payload.education === "string" ? payload.education.trim() : "";
    if (education.length > 120) {
      errors.education = "Education cannot exceed 120 characters";
    } else {
      sanitized.education = education;
    }
  }

  if (payload.institution !== undefined) {
    const institution =
      typeof payload.institution === "string" ? payload.institution.trim() : "";
    if (institution.length > 120) {
      errors.institution = "College or institution cannot exceed 120 characters";
    } else {
      sanitized.institution = institution;
    }
  }

  if (payload.location !== undefined) {
    const location =
      typeof payload.location === "string" ? payload.location.trim() : "";
    if (location.length > 100) {
      errors.location = "Location cannot exceed 100 characters";
    } else {
      sanitized.location = location;
    }
  }

  if (payload.experienceLevel !== undefined) {
    if (!EXPERIENCE_LEVELS.includes(payload.experienceLevel)) {
      errors.experienceLevel = "Invalid experience level";
    } else {
      sanitized.experienceLevel = payload.experienceLevel;
    }
  }

  if (payload.availability !== undefined) {
    const availability =
      typeof payload.availability === "string"
        ? payload.availability.trim()
        : "";
    if (!availability || availability.length > 100) {
      errors.availability = "Availability must be between 1 and 100 characters";
    } else {
      sanitized.availability = availability;
    }
  }

  if (payload.learningPreferences !== undefined) {
    if (!Array.isArray(payload.learningPreferences)) {
      errors.learningPreferences = "Learning preferences must be a list";
    } else {
      const cleaned = [
        ...new Set(
          payload.learningPreferences
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter(Boolean)
        ),
      ].slice(0, 10);
      sanitized.learningPreferences = cleaned;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
};

export const validateOfferedSkillInput = (payload = {}) => {
  const errors = {};
  const name =
    typeof payload.name === "string"
      ? payload.name.trim().replace(/\s+/g, " ")
      : "";
  const normalizedName = normalizeSkillName(name);
  const category = payload.category || "Other";
  const proficiency = payload.proficiency || "Intermediate";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";

  if (!name || name.length > 60) {
    errors.name = "Skill name must be between 1 and 60 characters";
  }
  if (!SKILL_CATEGORIES.includes(category)) {
    errors.category = "Please select a valid skill category";
  }
  if (!PROFICIENCY_LEVELS.includes(proficiency)) {
    errors.proficiency = "Please select a valid proficiency level";
  }
  if (description.length > 240) {
    errors.description = "Description cannot exceed 240 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      normalizedName,
      category,
      proficiency,
      description,
    },
  };
};

export const validateWantedSkillInput = (payload = {}) => {
  const errors = {};
  const name =
    typeof payload.name === "string"
      ? payload.name.trim().replace(/\s+/g, " ")
      : "";
  const normalizedName = normalizeSkillName(name);
  const category = payload.category || "Other";
  const currentLevel = payload.currentLevel || "Beginner";
  const learningGoal =
    typeof payload.learningGoal === "string" ? payload.learningGoal.trim() : "";

  if (!name || name.length > 60) {
    errors.name = "Skill name must be between 1 and 60 characters";
  }
  if (!SKILL_CATEGORIES.includes(category)) {
    errors.category = "Please select a valid skill category";
  }
  if (!WANTED_LEVELS.includes(currentLevel)) {
    errors.currentLevel = "Please select a valid current knowledge level";
  }
  if (learningGoal.length > 240) {
    errors.learningGoal = "Learning goal cannot exceed 240 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      normalizedName,
      category,
      currentLevel,
      learningGoal,
    },
  };
};
