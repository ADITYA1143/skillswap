import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { config } from "../config/env.js";
import {
  validateLoginInput,
  validateRegisterInput,
} from "../utils/validators.js";
import { formatPrivateUser } from "../utils/profileUtils.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const sanitizeUser = (user) => formatPrivateUser(user);

export const generateAuthToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: config.jwtExpiresIn,
  });
};

// POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const { isValid, errors, sanitized } = validateRegisterInput(req.body || {});
    if (!isValid) {
      return next(
        new AppError("Please fix the registration errors.", 400, {
          code: "VALIDATION_ERROR",
          errors,
        })
      );
    }

    const { name, email, password } = sanitized;

    // Check both normalized lowercase and legacy mixed-case email records.
    const existingUser = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
    });

    if (existingUser) {
      return next(
        new AppError("An account with this email already exists.", 409, {
          code: "EMAIL_EXISTS",
        })
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const { isValid, errors, sanitized } = validateLoginInput(req.body || {});
    if (!isValid) {
      return next(
        new AppError("Please enter a valid email and password.", 400, {
          code: "VALIDATION_ERROR",
          errors,
        })
      );
    }

    const { email, password } = sanitized;

    // Match normalized email first, with case-insensitive fallback for legacy accounts.
    let user = await User.findOne({ email }).select("+password");
    if (!user) {
      user = await User.findOne({
        email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
      }).select("+password");
    }

    if (!user) {
      return next(
        new AppError("Invalid email or password.", 401, {
          code: "INVALID_CREDENTIALS",
        })
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(
        new AppError("Invalid email or password.", 401, {
          code: "INVALID_CREDENTIALS",
        })
      );
    }

    const token = generateAuthToken(user._id);

    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/auth/me
export const getCurrentUser = async (req, res) => {
  return res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
};

// POST /api/auth/logout
export const logoutUser = async (req, res) => {
  return res.json({
    success: true,
    message: "Logged out successfully",
  });
};
