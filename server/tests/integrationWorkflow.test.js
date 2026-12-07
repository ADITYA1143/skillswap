import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import { buildPairKey } from "../models/Connection.js";
import { computeProfileCompletion, formatPublicUser } from "../utils/profileUtils.js";
import {
  addOfferedSkillToUser,
  addWantedSkillToUser,
  applyProfileUpdates,
} from "../services/userService.js";
import { computeMatchesForUser } from "../services/matchingService.js";
import {
  assertRequestTransition,
  validateRequestCreation,
} from "../services/requestService.js";
import {
  assertConnectionParticipant,
  formatConnection,
} from "../services/connectionService.js";
import {
  assertConversationParticipant,
  validateMessageContent,
} from "../services/chatService.js";
import {
  assertSessionAction,
  validateSessionProposal,
} from "../services/sessionService.js";
import {
  computeReviewStats,
  validateReviewCreation,
} from "../services/reviewService.js";
import {
  assertNotificationRecipient,
  createAndEmitNotification,
} from "../services/notificationService.js";

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test("Express app sets security headers, removes X-Powered-By, and attaches API rate limits", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.status, "degraded");
    assert.equal(body.database, "disconnected");
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(
      res.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin"
    );
    assert.ok(res.headers.get("x-ratelimit-limit"));
    assert.ok(res.headers.get("x-ratelimit-remaining"));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("End-to-end SkillSwap workflow across profiles, matching, requests, chat, sessions, reviews, and notifications", async () => {
  // 1. Two users register & complete profiles with complementary skills
  const userA = {
    _id: "507f1f77bcf86cd799439011",
    name: "Aarav",
    email: "aarav@example.com",
    skillsOffered: [],
    skillsWanted: [],
    learningPreferences: [],
  };
  const userB = {
    _id: "507f1f77bcf86cd799439012",
    name: "Diya",
    email: "diya@example.com",
    skillsOffered: [],
    skillsWanted: [],
    learningPreferences: [],
  };
  const outsiderId = "507f1f77bcf86cd799439099";

  applyProfileUpdates(userA, {
    bio: "MCA student building React apps",
    education: "MCA",
    experienceLevel: "Intermediate",
    availability: "Weekends",
    learningPreferences: ["1-on-1 Video Call"],
  });
  addOfferedSkillToUser(userA, {
    name: "React",
    category: "Web Development",
    proficiency: "Advanced",
  });
  addWantedSkillToUser(userA, {
    name: "Python",
    category: "Programming",
    currentLevel: "Beginner",
  });

  applyProfileUpdates(userB, {
    bio: "Python & ML enthusiast",
    education: "B.Tech",
    experienceLevel: "Advanced",
    availability: "Weekends",
    learningPreferences: ["Hands-on Projects"],
  });
  addOfferedSkillToUser(userB, {
    name: "Python",
    category: "Programming",
    proficiency: "Expert",
  });
  addWantedSkillToUser(userB, {
    name: "React",
    category: "Web Development",
    currentLevel: "Beginner",
  });

  assert.equal(computeProfileCompletion(userA).percentage, 100);
  assert.equal(computeProfileCompletion(userB).percentage, 100);
  assert.equal("email" in formatPublicUser(userB), false);

  // 2. Mutual skill matching ranks them at 100%
  const matchResult = computeMatchesForUser(userA, [userB]);
  assert.equal(matchResult.mutualMatches.length, 1);
  assert.equal(matchResult.mutualMatches[0].compatibilityScore, 100);

  // 3. Skill exchange request created & accepted
  const reqPayload = validateRequestCreation({
    sender: userA,
    receiver: userB,
    offeredSkillName: "React",
    requestedSkillName: "Python",
    message: "Let's swap React and Python!",
  });
  const pendingReq = {
    _id: "req-1",
    sender: userA._id,
    receiver: userB._id,
    ...reqPayload,
    status: "Pending",
  };
  assertRequestTransition({
    request: pendingReq,
    actorId: userB._id,
    action: "accept",
  });

  // 4. Connection established; outsider blocked
  const connection = {
    _id: "conn-1",
    pairKey: buildPairKey(userA._id, userB._id),
    users: [userA, userB],
    exchangedSkills: [
      { mentor: userA._id, learner: userB._id, skillName: "React" },
      { mentor: userB._id, learner: userA._id, skillName: "Python" },
    ],
    status: "Active",
  };
  assert.throws(
    () => assertConnectionParticipant(connection, outsiderId),
    (err) => err.statusCode === 403
  );
  assert.equal(formatConnection(connection, userA._id).peer.name, "Diya");

  // 5. Private conversation & message validation
  const conversation = {
    _id: "conv-1",
    participants: [userA._id, userB._id],
  };
  assert.throws(
    () => assertConversationParticipant(conversation, outsiderId),
    (err) => err.statusCode === 403
  );
  assert.equal(validateMessageContent("  Hey Diya!  "), "Hey Diya!");

  // 6. Session proposed -> confirmed -> completed
  const futureDate = new Date(Date.now() + 86_400_000).toISOString();
  const sessData = validateSessionProposal({
    connection,
    proposerId: userA._id,
    mentorId: userB._id,
    title: "Python Foundations",
    skill: "Python",
    scheduledAt: futureDate,
    durationMinutes: 60,
    meetingLink: "https://meet.google.com/abc-defg-hij",
  });
  const session = {
    _id: "sess-1",
    connection: connection._id,
    ...sessData,
    status: "Proposed",
  };

  assertSessionAction({ session, actorId: userB._id, action: "accept" });
  session.status = "Confirmed";
  assertSessionAction({ session, actorId: userA._id, action: "complete" });
  session.status = "Completed";

  // 7. Review submitted & stats calculated; duplicate & outsider blocked
  const reviewData = validateReviewCreation({
    session,
    reviewerId: userA._id,
    rating: 5,
    teachingQuality: 5,
    communication: 5,
    comment: "Fantastic session!",
  });
  assert.equal(reviewData.reviewedUserId, userB._id);
  const stats = computeReviewStats([reviewData]);
  assert.equal(stats.averageRating, 5);
  assert.equal(stats.reviewCount, 1);

  assert.throws(
    () =>
      validateReviewCreation({
        session,
        reviewerId: outsiderId,
        rating: 5,
        teachingQuality: 5,
        communication: 5,
      }),
    (err) => err.statusCode === 403
  );

  // 8. Notification emitted and recipient-verified
  const emitted = [];
  const notif = await createAndEmitNotification({
    recipientId: userB._id,
    actorId: userA._id,
    type: "review_received",
    title: "New Review",
    message: "Aarav rated your session 5/5.",
    io: {
      to: (room) => ({ emit: (ev, data) => emitted.push({ room, ev, data }) }),
    },
    NotificationModel: {
      create: async (doc) => ({ _id: "notif-1", ...doc, createdAt: new Date() }),
    },
  });
  assert.equal(emitted.length, 1);
  assert.throws(
    () => assertNotificationRecipient({ recipient: notif.recipientId }, outsiderId),
    (err) => err.statusCode === 403
  );
});
