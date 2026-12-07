import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import {
  assertSessionAction,
  formatSession,
  validateSessionProposal,
} from "../services/sessionService.js";
import {
  computeReviewStats,
  validateReviewCreation,
} from "../services/reviewService.js";

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const activeConnection = {
  _id: "conn-1",
  users: ["u1", "u2"],
  status: "Active",
};

const futureIso = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

test("validateSessionProposal validates connection, participants, date, duration, and URL", () => {
  assert.throws(
    () =>
      validateSessionProposal({
        connection: { ...activeConnection, status: "Ended" },
        proposerId: "u1",
        title: "React Intro",
        skill: "React",
        scheduledAt: futureIso(),
      }),
    (err) => err.statusCode === 403 && err.code === "CONNECTION_INACTIVE"
  );

  assert.throws(
    () =>
      validateSessionProposal({
        connection: activeConnection,
        proposerId: "u3",
        title: "React Intro",
        skill: "React",
        scheduledAt: futureIso(),
      }),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.throws(
    () =>
      validateSessionProposal({
        connection: activeConnection,
        proposerId: "u1",
        title: "React Intro",
        skill: "React",
        scheduledAt: "2020-01-01T10:00:00Z",
      }),
    (err) => err.statusCode === 400 && err.code === "PAST_DATE"
  );

  assert.throws(
    () =>
      validateSessionProposal({
        connection: activeConnection,
        proposerId: "u1",
        title: "React Intro",
        skill: "React",
        scheduledAt: futureIso(),
        durationMinutes: 10,
      }),
    (err) => err.statusCode === 400 && err.code === "INVALID_DURATION"
  );

  assert.throws(
    () =>
      validateSessionProposal({
        connection: activeConnection,
        proposerId: "u1",
        title: "React Intro",
        skill: "React",
        scheduledAt: futureIso(),
        meetingLink: "javascript:alert(1)",
      }),
    (err) => err.statusCode === 400 && err.code === "INVALID_MEETING_LINK"
  );

  const valid = validateSessionProposal({
    connection: activeConnection,
    proposerId: "u1",
    mentorId: "u2",
    title: "Python Basics",
    skill: "Python",
    scheduledAt: futureIso(),
    timezone: "Asia/Kolkata",
    durationMinutes: 60,
    meetingLink: "https://meet.google.com/abc-defg-hij",
  });
  assert.equal(valid.mentor, "u2");
  assert.equal(valid.learner, "u1");
  assert.equal(valid.timezone, "Asia/Kolkata");
});

test("assertSessionAction enforces role and status transitions", () => {
  const proposed = {
    _id: "sess-1",
    connection: "conn-1",
    participants: ["u1", "u2"],
    proposer: "u1",
    mentor: "u1",
    learner: "u2",
    status: "Proposed",
  };

  // Proposer cannot confirm their own proposal
  assert.throws(
    () => assertSessionAction({ session: proposed, actorId: "u1", action: "accept" }),
    (err) => err.statusCode === 403 && err.code === "CANNOT_SELF_CONFIRM"
  );

  // Other participant can confirm
  assert.doesNotThrow(() =>
    assertSessionAction({ session: proposed, actorId: "u2", action: "accept" })
  );

  // Cannot complete a Proposed session
  assert.throws(
    () => assertSessionAction({ session: proposed, actorId: "u2", action: "complete" }),
    (err) => err.statusCode === 409 && err.code === "INVALID_STATUS_TRANSITION"
  );

  const formattedForU2 = formatSession(proposed, "u2");
  assert.equal(formattedForU2.canConfirm, true);
  assert.equal(formattedForU2.myRole, "learner");
});

test("validateReviewCreation and computeReviewStats enforce completion, uniqueness, and averages", () => {
  const completedSession = {
    _id: "sess-1",
    participants: ["u1", "u2"],
    skill: "Python",
    status: "Completed",
  };

  assert.throws(
    () =>
      validateReviewCreation({
        session: { ...completedSession, status: "Confirmed" },
        reviewerId: "u1",
        rating: 5,
        teachingQuality: 5,
        communication: 5,
      }),
    (err) => err.statusCode === 409 && err.code === "SESSION_NOT_COMPLETED"
  );

  assert.throws(
    () =>
      validateReviewCreation({
        session: completedSession,
        reviewerId: "u3",
        rating: 5,
        teachingQuality: 5,
        communication: 5,
      }),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.throws(
    () =>
      validateReviewCreation({
        session: completedSession,
        reviewerId: "u1",
        rating: 5,
        teachingQuality: 5,
        communication: 5,
        existingReview: { _id: "rev-1" },
      }),
    (err) => err.statusCode === 409 && err.code === "DUPLICATE_REVIEW"
  );

  const valid = validateReviewCreation({
    session: completedSession,
    reviewerId: "u1",
    rating: 5,
    teachingQuality: 4,
    communication: 5,
    comment: "Very clear explanations!",
  });
  assert.equal(valid.reviewedUserId, "u2");
  assert.equal(valid.skill, "Python");

  const stats = computeReviewStats([
    { rating: 5, teachingQuality: 5, communication: 4 },
    { rating: 4, teachingQuality: 4, communication: 5 },
  ]);
  assert.equal(stats.reviewCount, 2);
  assert.equal(stats.averageRating, 4.5);
  assert.equal(stats.avgTeachingQuality, 4.5);
  assert.equal(stats.avgCommunication, 4.5);
});

test("sessions and reviews routes require authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const r1 = await fetch(`${baseUrl}/api/sessions`);
    assert.equal(r1.status, 401);

    const r2 = await fetch(`${baseUrl}/api/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(r2.status, 401);

    const r3 = await fetch(`${baseUrl}/api/reviews/me`);
    assert.equal(r3.status, 401);

    const r4 = await fetch(
      `${baseUrl}/api/reviews/user/507f1f77bcf86cd799439011`
    );
    assert.equal(r4.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
