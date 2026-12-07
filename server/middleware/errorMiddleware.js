import AppError from "../utils/AppError.js";

/**
 * Catch-all handler for unmatched API routes.
 */
export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Centralized Express 5 error-handling middleware.
 * Normalizes operational, Mongoose, and JWT errors into consistent JSON.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let code = err.code || undefined;
  let errors = err.errors || undefined;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.fromEntries(
      Object.entries(err.errors || {}).map(([field, detail]) => [
        field,
        detail.message,
      ])
    );
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    message = `${
      duplicateField.charAt(0).toUpperCase() + duplicateField.slice(1)
    } already exists`;
    code = "DUPLICATE_RESOURCE";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your session has expired. Please log in again.";
    code = "TOKEN_EXPIRED";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
    code = "INVALID_TOKEN";
  }

  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong. Please try again later.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(code ? { code } : {}),
    ...(errors ? { errors } : {}),
  });
};
