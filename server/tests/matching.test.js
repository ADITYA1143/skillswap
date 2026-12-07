import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import {
  computeMatchesForUser,
  evaluateUserMatch,
} from "../services/matchingService.js";

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const userA = {
  _id: "user-a",
  name: "User A",
  experienceLevel: "Intermediate",
  averageRating: 4.5,
  skillsOffered: [
    { name: "React", category: "Web Development", proficiency: "Advanced" },
    { name: "Java", category: "Programming", proficiency: "Intermediate" },
    { name: "HTML", category: "Web Development", proficiency: "Expert" },
  ],
  skillsWanted: [
    { name: "Python", category: "Programming", currentLevel: "Beginner" },
    { name: "Figma", category: "UI/UX Design", currentLevel: "Beginner" },
    { name: "MongoDB", category: "Web Development", currentLevel: "Beginner" },
  ],
};

const userB = {
  _id: "user-b",
  name: "User B",
  experienceLevel: "Advanced",
  averageRating: 4.9,
  skillsOffered: [
    { name: "  python ", category: "Programming", proficiency: "Expert" },
    { name: "FIGMA", category: "UI/UX Design", proficiency: "Advanced" },
    { name: "MongoDB", category: "Web Development", proficiency: "Advanced" },
  ],
  skillsWanted: [
    { name: "react", category: "Web Development", currentLevel: "Beginner" },
    { name: "Java", category: "Programming", currentLevel: "Beginner" },
    { name: "HTML", category: "Web Development", currentLevel: "Beginner" },
  ],
};

test("exact complementary skills yield 100% mutual compatibility", () => {
  const match = evaluateUserMatch(userA, userB);

  assert.equal(match.isMutual, true);
  assert.equal(match.matchType, "mutual");
  assert.equal(match.learningCompatibility, 100);
  assert.equal(match.teachingCompatibility, 100);
  assert.equal(match.compatibilityScore, 100);
  assert.equal(match.skillsTheyCanTeachMe.length, 3);
  assert.equal(match.skillsICanTeachThem.length, 3);
  assert.equal("email" in match.user, false);
});

test("duplicate skills do not inflate scores and empty lists avoid division by zero", () => {
  const bloatedCandidate = {
    _id: "user-bloated",
    name: "Bloated",
    skillsOffered: [
      { name: "Python", category: "Programming" },
      { name: "python", category: "Programming" },
      { name: "  PYTHON  ", category: "Programming" },
    ],
    skillsWanted: [
      { name: "React", category: "Web Development" },
      { name: "react", category: "Web Development" },
    ],
  };

  const match = evaluateUserMatch(userA, bloatedCandidate);
  assert.equal(match.learningCompatibility, 33); // 1 of 3 unique wanted skills
  assert.equal(match.teachingCompatibility, 100); // 1 of 1 unique wanted skill
  assert.equal(match.compatibilityScore, 67);

  const emptyUser = { _id: "empty", name: "Empty", skillsOffered: [], skillsWanted: [] };
  const emptyMatch = evaluateUserMatch(emptyUser, userB);
  assert.equal(emptyMatch.compatibilityScore, 0);
  assert.equal(emptyMatch.matchType, "none");
  assert.equal(Number.isNaN(emptyMatch.learningCompatibility), false);
  assert.equal(Number.isNaN(emptyMatch.teachingCompatibility), false);
});

test("one-directional matches are separated from mutual matches", () => {
  const mentorOnly = {
    _id: "mentor-only",
    name: "Mentor Only",
    experienceLevel: "Advanced",
    averageRating: 5.0,
    skillsOffered: [{ name: "Python", category: "Programming" }],
    skillsWanted: [{ name: "Guitar", category: "Music" }],
  };

  const partialMutual = {
    _id: "partial-mutual",
    name: "Partial Mutual",
    experienceLevel: "Intermediate",
    averageRating: 4.2,
    skillsOffered: [{ name: "Figma", category: "UI/UX Design" }],
    skillsWanted: [{ name: "React", category: "Web Development" }],
  };

  const result = computeMatchesForUser(userA, [
    userA, // self must be excluded
    mentorOnly,
    partialMutual,
    userB,
  ]);

  assert.equal(result.mutualMatches.length, 2);
  assert.equal(result.mutualMatches[0].user.id, "user-b");
  assert.equal(result.mutualMatches[0].compatibilityScore, 100);
  assert.equal(result.mutualMatches[1].user.id, "partial-mutual");
  assert.equal(result.mutualMatches[1].compatibilityScore, 67);

  assert.equal(result.mentorshipOpportunities.length, 1);
  assert.equal(result.mentorshipOpportunities[0].user.id, "mentor-only");
  assert.equal(result.mentorshipOpportunities[0].isMutual, false);
  assert.equal(result.mentorshipOpportunities[0].matchType, "mentorship_for_me");
});

test("computeMatchesForUser filters and sorts accurately", () => {
  const resultByCategory = computeMatchesForUser(userA, [userB], {
    filters: { category: "UI/UX Design", type: "mutual" },
  });
  assert.equal(resultByCategory.mutualMatches.length, 1);

  const resultMissingCategory = computeMatchesForUser(userA, [userB], {
    filters: { category: "Music" },
  });
  assert.equal(resultMissingCategory.summary.totalMatches, 0);

  const searchResult = computeMatchesForUser(userA, [userB], {
    filters: { search: "mongodb" },
  });
  assert.equal(searchResult.mutualMatches.length, 1);
});

test("match routes require authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const r1 = await fetch(`${baseUrl}/api/matches`);
    assert.equal(r1.status, 401);

    const r2 = await fetch(`${baseUrl}/api/matches/recommendations`);
    assert.equal(r2.status, 401);

    const r3 = await fetch(`${baseUrl}/api/matches/507f1f77bcf86cd799439011`);
    assert.equal(r3.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
