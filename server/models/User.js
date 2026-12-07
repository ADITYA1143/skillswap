import mongoose from "mongoose";
import {
  EXPERIENCE_LEVELS,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  WANTED_LEVELS,
  normalizeSkillName,
} from "../utils/skillCatalog.js";

const offeredSkillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
      maxlength: [60, "Skill name cannot exceed 60 characters"],
    },
    normalizedName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      default: "Other",
    },
    proficiency: {
      type: String,
      enum: PROFICIENCY_LEVELS,
      default: "Intermediate",
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [240, "Description cannot exceed 240 characters"],
    },
  },
  { _id: true }
);

const wantedSkillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
      maxlength: [60, "Skill name cannot exceed 60 characters"],
    },
    normalizedName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      default: "Other",
    },
    currentLevel: {
      type: String,
      enum: WANTED_LEVELS,
      default: "Beginner",
    },
    learningGoal: {
      type: String,
      default: "",
      trim: true,
      maxlength: [240, "Learning goal cannot exceed 240 characters"],
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    avatar: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Avatar URL cannot exceed 500 characters"],
    },
    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Bio cannot exceed 500 characters"],
    },
    education: {
      type: String,
      default: "",
      trim: true,
      maxlength: [120, "Education cannot exceed 120 characters"],
    },
    institution: {
      type: String,
      default: "",
      trim: true,
      maxlength: [120, "Institution cannot exceed 120 characters"],
    },
    location: {
      type: String,
      default: "",
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
    },
    skillsOffered: {
      type: [offeredSkillSchema],
      default: [],
    },
    skillsWanted: {
      type: [wantedSkillSchema],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: "Beginner",
    },
    learningPreferences: {
      type: [String],
      default: [],
    },
    availability: {
      type: String,
      default: "Flexible",
      trim: true,
      maxlength: [100, "Availability cannot exceed 100 characters"],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedSessions: {
      type: Number,
      default: 0,
      min: 0,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre("validate", function normalizeSkillSubdocs() {
  if (Array.isArray(this.skillsOffered)) {
    for (const skill of this.skillsOffered) {
      if (skill.name) {
        skill.name = skill.name.trim().replace(/\s+/g, " ");
        skill.normalizedName = normalizeSkillName(skill.name);
      }
    }
  }
  if (Array.isArray(this.skillsWanted)) {
    for (const skill of this.skillsWanted) {
      if (skill.name) {
        skill.name = skill.name.trim().replace(/\s+/g, " ");
        skill.normalizedName = normalizeSkillName(skill.name);
      }
    }
  }
});

userSchema.index({ name: 1 });
userSchema.index({ "skillsOffered.normalizedName": 1 });
userSchema.index({ "skillsWanted.normalizedName": 1 });
userSchema.index({ "skillsOffered.category": 1 });

export default mongoose.model("User", userSchema);
