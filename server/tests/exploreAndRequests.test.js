import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import { buildExploreResults } from "../services/exploreService.js";
import {
  assertRequestTransition,
  validateRequestCreation,
} from "../services/requestService.js";

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const alice = {
  _id: "user-alice",
  name: "Alice",
  experienceLevel: "Intermediate",
  skillsOffered: [
    { name: "React", category: "Web Development", proficiency: "Advanced" },
  ],
  skillsWanted: [
    { name: "Python", category: "Programming", currentLevel: "Beginner" },
  ],
};

const bob = {
  _id: "user-bob",
  name: "Bob",
  experienceLevel: "Advanced",
  averageRating: 4.8,
  skillsOffered: [
    { name: "Python", category: "Programming", proficiency: "Expert" },
  ],
  skillsWanted: [
    { name: "React", category: "Web Development", currentLevel: "Beginner" },
  ],
};

const carol = {
  _id: "user-carol",
  name: "Carol",
  experienceLevel: "Beginner",
  averageRating: 4.9,
  skillsOffered: [
    { name: "Guitar", category: "Music", proficiency: "Intermediate" },
  ],
  skillsWanted: [
    { name: "Photography", category: "Photography", currentLevel: "Beginner" },
  ],
};

test("buildExploreResults filters, paginates, and attaches relationship status", () => {
  const statusMap = new Map([["user-bob", "pending_sent"]]);

  const allRes = buildExploreResults(alice, [alice, bob, carol], {
    page: 1,
    limit: 1,
    statusMap,
  });
  assert.equal(allRes.pagination.total, 2);
  assert.equal(allRes.pagination.totalPages, 2);
  assert.equal(allRes.pagination.hasNext, true);
  assert.equal(allRes.users[0].user.id, "user-bob");
  assert.equal(allRes.users[0].connectionStatus, "pending_sent");

  const musicRes = buildExploreResults(alice, [alice, bob, carol], {
    category: "Music",
  });
  assert.equal(musicRes.pagination.total, 1);
  assert.equal(musicRes.users[0].user.id, "user-carol");

  const mutualRes = buildExploreResults(alice, [alice, bob, carol], {
    matchType: "mutual",
  });
  assert.equal(mutualRes.pagination.total, 1);
  assert.equal(mutualRes.users[0].user.id, "user-bob");
});

test("validateRequestCreation enforces self, connection, duplicate, and skill ownership rules", () => {
  assert.throws(
    () =>
      validateRequestCreation({
        sender: alice,
        receiver: alice,
        offeredSkillName: "React",
        requestedSkillName: "React",
      }),
    (err) => err.statusCode === 400 && err.code === "SELF_REQUEST"
  );

  assert.throws(
    () =>
      validateRequestCreation({
        sender: alice,
        receiver: bob,
        offeredSkillName: "React",
        requestedSkillName: "Python",
        existingConnection: { status: "Active" },
      }),
    (err) => err.statusCode === 409 && err.code === "ALREADY_CONNECTED"
  );

  assert.throws(
    () =>
      validateRequestCreation({
        sender: alice,
        receiver: bob,
        offeredSkillName: "React",
        requestedSkillName: "Python",
        existingPendingRequest: { sender: bob._id, receiver: alice._id },
      }),
    (err) => err.statusCode === 409 && err.code === "DUPLICATE_REQUEST"
  );

  assert.throws(
    () =>
      validateRequestCreation({
        sender: alice,
        receiver: bob,
        offeredSkillName: "Rust",
        requestedSkillName: "Python",
      }),
    (err) => err.statusCode === 400 && err.code === "INVALID_OFFERED_SKILL"
  );

  assert.throws(
    () =>
      validateRequestCreation({
        sender: alice,
        receiver: bob,
        offeredSkillName: "React",
        requestedSkillName: "Guitar",
      }),
    (err) => err.statusCode === 400 && err.code === "INVALID_REQUESTED_SKILL"
  );

  const valid = validateRequestCreation({
    sender: alice,
    receiver: bob,
    offeredSkillName: "  react ",
    requestedSkillName: "PYTHON",
    message: "  Excited to swap skills!  ",
  });
  assert.equal(valid.offeredSkill.name, "React");
  assert.equal(valid.requestedSkill.name, "Python");
  assert.equal(valid.message, "Excited to swap skills!");
});

test("assertRequestTransition enforces actor role and pending status", () => {
  const pendingReq = {
    _id: "req-1",
    sender: "user-alice",
    receiver: "user-bob",
    status: "Pending",
  };

  assert.throws(
    () => assertRequestTransition({ request: null, actorId: "user-bob", action: "accept" }),
    (err) => err.statusCode === 404 && err.code === "REQUEST_NOT_FOUND"
  );

  assert.throws(
    () => assertRequestTransition({ request: pendingReq, actorId: "user-alice", action: "accept" }),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.throws(
    () => assertRequestTransition({ request: pendingReq, actorId: "user-bob", action: "cancel" }),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.throws(
    () =>
      assertRequestTransition({
        request: { ...pendingReq, status: "Accepted" },
        actorId: "user-bob",
        action: "reject",
      }),
    (err) => err.statusCode === 409 && err.code === "INVALID_STATUS_TRANSITION"
  );

  assert.doesNotThrow(() =>
    assertRequestTransition({ request: pendingReq, actorId: "user-bob", action: "accept" })
  );
  assert.doesNotThrow(() =>
    assertRequestTransition({ request: pendingReq, actorId: "user-alice", action: "cancel" })
  );
});

test("explore and request endpoints require authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const exploreRes = await fetch(`${baseUrl}/api/users/explore`);
    assert.equal(exploreRes.status, 401);

    const listReqRes = await fetch(`${baseUrl}/api/requests`);
    assert.equal(listReqRes.status, 401);

    const createReqRes = await fetch(`${baseUrl}/api/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(createReqRes.status, 401);

    const acceptRes = await fetch(
      `${baseUrl}/api/requests/507f1f77bcf86cd799439011/accept`,
      { method: "PATCH" }
    );
    assert.equal(acceptRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
