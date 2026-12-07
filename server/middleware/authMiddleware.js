import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

/**
 * Verifies the Bearer JWT in the Authorization header and attaches the
 * authenticated user (without password) to `req.user`.
 */
export const createProtectMiddleware = ({
  userModel = User,
  jwtLib = jwt,
  getSecret = () => process.env.JWT_SECRET,
} = {}) => {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(
        new AppError("Authentication required. Please log in.", 401, {
          code: "NO_TOKEN",
        })
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(
        new AppError("Authentication token is missing.", 401, {
          code: "NO_TOKEN",
        })
      );
    }

    try {
      const secret = getSecret();
      if (!secret) {
        return next(new AppError("Server authentication configuration error", 500));
      }

      const decoded = jwtLib.verify(token, secret);
      const user = await userModel.findById(decoded.id).select("-password");

      if (!user) {
        return next(
          new AppError("Authenticated user no longer exists.", 401, {
            code: "USER_NOT_FOUND",
          })
        );
      }

      req.user = user;
      return next();
    } catch (err) {
      return next(err);
    }
  };
};

export const protect = createProtectMiddleware();
