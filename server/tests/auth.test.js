import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import express from "express";

import app from "../app.js";
import { sanitizeUser } from "../controllers/authController.js";
import { createProtectMiddleware } from "../middleware/authMiddleware.js";
import { errorHandler } from "../middleware/errorMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  normalizeEmail,
  validateLoginInput,
  validatePasswordStrength,
  validateRegisterInput,
} from "../utils/validators.js";

const TEST_SECRET = "test-only-jwt-secret-key-32-chars-min";

const startTestServer = async (expressApp) => {
  return new Promise((resolve) => {
    const server = expressApp.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
};

test("validators normalize email and enforce strong passwords", () => {
  assert.equal(normalizeEmail("  Student@Example.COM "), "student@example.com");

  assert.match(validatePasswordStrength("short"), /at least 8/i);
  assert.match(validatePasswordStrength("alllowercase1"), /uppercase/i);
  assert.match(validatePasswordStrength("ALLUPPERCASE1"), /lowercase/i);
  assert.match(validatePasswordStrength("NoNumbersHere"), /number/i);
  assert.equal(validatePasswordStrength("StrongPass1"), null);

  const regInvalid = validateRegisterInput({
    name: "A",
    email: "bad-email",
    password: "123",
  });
  assert.equal(regInvalid.isValid, false);
  assert.ok(regInvalid.errors.name);
  assert.ok(regInvalid.errors.email);
  assert.ok(regInvalid.errors.password);

  const regValid = validateRegisterInput({
    name: "  Aarav Sharma  ",
    email: "  Aarav@Example.COM ",
    password: "Password1",
  });
  assert.equal(regValid.isValid, true);
  assert.equal(regValid.sanitized.name, "Aarav Sharma");
  assert.equal(regValid.sanitized.email, "aarav@example.com");

  const loginInvalid = validateLoginInput({ email: "invalid", password: "" });
  assert.equal(loginInvalid.isValid, false);
});

test("sanitizeUser strips password and internal fields", () => {
  const sanitized = sanitizeUser({
    _id: "507f1f77bcf86cd799439011",
    name: "Priya",
    email: "priya@example.com",
    password: "$2a$12$hashedpassword",
    __v: 0,
  });

  assert.equal(sanitized.id, "507f1f77bcf86cd799439011");
  assert.equal(sanitized.name, "Priya");
  assert.equal(sanitized.email, "priya@example.com");
  assert.equal("password" in sanitized, false);
  assert.equal("__v" in sanitized, false);
});

test("protect middleware rejects missing, invalid, expired, and orphaned tokens", async () => {
  const fakeUser = {
    _id: "507f1f77bcf86cd799439011",
    name: "Rohan",
    email: "rohan@example.com",
  };

  const mockUserModel = {
    findById: (id) => ({
      select: async () => (id === fakeUser._id ? fakeUser : null),
    }),
  };

  const protect = createProtectMiddleware({
    userModel: mockUserModel,
    getSecret: () => TEST_SECRET,
  });

  const testApp = express();
  testApp.get("/protected", protect, (req, res) => {
    res.json({ success: true, user: req.user });
  });
  testApp.use(errorHandler);

  const { server, baseUrl } = await startTestServer(testApp);

  try {
    // 1. Missing token
    const noTokenRes = await fetch(`${baseUrl}/protected`);
    assert.equal(noTokenRes.status, 401);
    const noTokenJson = await noTokenRes.json();
    assert.equal(noTokenJson.code, "NO_TOKEN");

    // 2. Invalid token
    const badTokenRes = await fetch(`${baseUrl}/protected`, {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.equal(badTokenRes.status, 401);
    const badTokenJson = await badTokenRes.json();
    assert.equal(badTokenJson.code, "INVALID_TOKEN");

    // 3. Expired token
    const expiredToken = jwt.sign({ id: fakeUser._id }, TEST_SECRET, {
      expiresIn: "-1s",
    });
    const expiredRes = await fetch(`${baseUrl}/protected`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);
    const expiredJson = await expiredRes.json();
    assert.equal(expiredJson.code, "TOKEN_EXPIRED");

    // 4. Orphaned user token
    const orphanToken = jwt.sign({ id: "000000000000000000000000" }, TEST_SECRET, {
      expiresIn: "1h",
    });
    const orphanRes = await fetch(`${baseUrl}/protected`, {
      headers: { Authorization: `Bearer ${orphanToken}` },
    });
    assert.equal(orphanRes.status, 401);
    const orphanJson = await orphanRes.json();
    assert.equal(orphanJson.code, "USER_NOT_FOUND");

    // 5. Valid token
    const validToken = jwt.sign({ id: fakeUser._id }, TEST_SECRET, {
      expiresIn: "1h",
    });
    const okRes = await fetch(`${baseUrl}/protected`, {
      headers: { Authorization: `Bearer ${validToken}` },
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.user.email, fakeUser.email);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("rate limiter blocks requests beyond configured threshold", async () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
  const testApp = express();
  testApp.get("/limited", limiter, (_req, res) => res.json({ ok: true }));

  const { server, baseUrl } = await startTestServer(testApp);

  try {
    const r1 = await fetch(`${baseUrl}/limited`);
    const r2 = await fetch(`${baseUrl}/limited`);
    const r3 = await fetch(`${baseUrl}/limited`);

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);
    assert.ok(r3.headers.get("retry-after"));
    const body = await r3.json();
    assert.equal(body.code, "RATE_LIMIT_EXCEEDED");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("app routes enforce auth, validation, CORS, and centralized 404/error responses", async () => {
  const { server, baseUrl } = await startTestServer(app);

  try {
    // Health check with allowed origin (reports 503 degraded when DB is disconnected)
    const healthRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(healthRes.status, 503);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, "degraded");
    assert.equal(healthJson.database, "disconnected");
    assert.equal(
      healthRes.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );

    // Disallowed CORS origin
    const badCorsRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "https://evil.example.com" },
    });
    assert.equal(badCorsRes.status, 403);
    const badCorsJson = await badCorsRes.json();
    assert.equal(badCorsJson.code, "CORS_FORBIDDEN");

    // Protected endpoints reject unauthenticated requests
    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
    });
    assert.equal(logoutRes.status, 401);

    const passwordRes = await fetch(`${baseUrl}/api/auth/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: "Old1", newPassword: "NewPassword1" }),
    });
    assert.equal(passwordRes.status, 401);

    // Validation rejects weak registration payload before hitting DB
    const weakRegRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "invalid",
        password: "weak",
      }),
    });
    assert.equal(weakRegRes.status, 400);
    const weakRegJson = await weakRegRes.json();
    assert.equal(weakRegJson.code, "VALIDATION_ERROR");

    // 404 handler
    const missingRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingRes.status, 404);
    const missingJson = await missingRes.json();
    assert.equal(missingJson.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
