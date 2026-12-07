import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import app from "../app.js";
import User from "../models/User.js";
import { normalizeSkillName } from "../utils/skillCatalog.js";
import {
  computeProfileCompletion,
  formatPrivateUser,
  formatPublicUser,
} from "../utils/profileUtils.js";
import {
  addOfferedSkillToUser,
  addWantedSkillToUser,
  applyProfileUpdates,
  removeOfferedSkillFromUser,
  removeWantedSkillFromUser,
  updateOfferedSkillOnUser,
  updateWantedSkillOnUser,
} from "../services/userService.js";

const makeMockUser = (overrides = {}) => ({
  _id: "507f1f77bcf86cd799439011",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  avatar: "",
  bio: "",
  education: "",
  institution: "",
  location: "",
  skillsOffered: [],
  skillsWanted: [],
  experienceLevel: "Beginner",
  learningPreferences: [],
  availability: "Flexible",
  averageRating: 0,
  reviewCount: 0,
  completedSessions: 0,
  profileCompleted: false,
  ...overrides,
});

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test("normalizeSkillName trims, collapses whitespace, and lowercases", () => {
  assert.equal(normalizeSkillName("  React   JS "), "react js");
  assert.equal(normalizeSkillName("PYTHON"), "python");
  assert.equal(normalizeSkillName(""), "");
});

test("legacy user objects without profile fields format safely without errors", () => {
  const legacyUser = {
    _id: "507f1f77bcf86cd799439099",
    name: "Legacy Student",
    email: "legacy@example.com",
    password: "hashed-password",
  };

  const privateFormatted = formatPrivateUser(legacyUser);
  assert.equal(privateFormatted.bio, "");
  assert.deepEqual(privateFormatted.skillsOffered, []);
  assert.deepEqual(privateFormatted.skillsWanted, []);
  assert.equal(privateFormatted.profileCompleted, false);
  assert.equal(privateFormatted.profileCompletion.percentage, 0);
  assert.equal("password" in privateFormatted, false);

  const publicFormatted = formatPublicUser(legacyUser);
  assert.equal("email" in publicFormatted, false);
  assert.equal("password" in publicFormatted, false);
  assert.equal(publicFormatted.name, "Legacy Student");
});

test("profile updates validate fields and recalculate completion", () => {
  const user = makeMockUser();

  assert.throws(
    () => applyProfileUpdates(user, { avatar: "javascript:alert(1)" }),
    (err) => err.statusCode === 400 && err.code === "VALIDATION_ERROR"
  );

  applyProfileUpdates(user, {
    bio: "MCA student passionate about full-stack web apps.",
    education: "MCA",
    institution: "NIT",
    location: "Bengaluru",
    experienceLevel: "Intermediate",
    availability: "Weekends",
    learningPreferences: ["1-on-1 Video Call", "Hands-on Projects", "1-on-1 Video Call"],
  });

  assert.equal(user.learningPreferences.length, 2);
  assert.equal(user.profileCompleted, false);
  assert.equal(computeProfileCompletion(user).percentage, 50);
});

test("offered and wanted skill CRUD prevents duplicates and tracks completion", () => {
  const user = makeMockUser({
    bio: "Full-stack developer",
    education: "MCA",
    experienceLevel: "Intermediate",
    availability: "Evenings",
    learningPreferences: ["Hands-on Projects"],
  });

  addOfferedSkillToUser(user, {
    name: "  React  ",
    category: "Web Development",
    proficiency: "Advanced",
    description: "Hooks and state architecture",
  });
  user.skillsOffered[0]._id = "skill-off-1";

  // Duplicate check (case & whitespace insensitive)
  assert.throws(
    () =>
      addOfferedSkillToUser(user, {
        name: "react",
        category: "Web Development",
        proficiency: "Beginner",
      }),
    (err) => err.statusCode === 409 && err.code === "DUPLICATE_SKILL"
  );

  addWantedSkillToUser(user, {
    name: "Python",
    category: "Programming",
    currentLevel: "Beginner",
    learningGoal: "Backend scripting",
  });
  user.skillsWanted[0]._id = "skill-want-1";

  assert.equal(user.profileCompleted, true);
  assert.equal(computeProfileCompletion(user).percentage, 100);

  // Update offered skill
  updateOfferedSkillOnUser(user, "skill-off-1", {
    name: "React.js",
    category: "Web Development",
    proficiency: "Expert",
    description: "Updated description",
  });
  assert.equal(user.skillsOffered[0].name, "React.js");
  assert.equal(user.skillsOffered[0].proficiency, "Expert");

  // Update wanted skill
  updateWantedSkillOnUser(user, "skill-want-1", {
    name: "Python 3",
    category: "Programming",
    currentLevel: "Intermediate",
    learningGoal: "FastAPI",
  });
  assert.equal(user.skillsWanted[0].name, "Python 3");

  // Delete skills
  removeOfferedSkillFromUser(user, "skill-off-1");
  assert.equal(user.skillsOffered.length, 0);
  assert.equal(user.profileCompleted, false);

  removeWantedSkillFromUser(user, "skill-want-1");
  assert.equal(user.skillsWanted.length, 0);

  assert.throws(
    () => removeOfferedSkillFromUser(user, "missing-id"),
    (err) => err.statusCode === 404 && err.code === "SKILL_NOT_FOUND"
  );
});

test("User model pre-validate hook normalizes skill subdocuments", async () => {
  const doc = new User({
    name: "Priya",
    email: "Priya@Example.COM",
    password: "HashedPassword1",
    skillsOffered: [{ name: "  Node   JS ", category: "Web Development" }],
    skillsWanted: [{ name: "  UI/UX   Design ", category: "UI/UX Design" }],
  });

  await doc.validate();
  assert.equal(doc.email, "priya@example.com");
  assert.equal(doc.skillsOffered[0].name, "Node JS");
  assert.equal(doc.skillsOffered[0].normalizedName, "node js");
  assert.equal(doc.skillsWanted[0].normalizedName, "ui/ux design");
});

test("user routes enforce authentication and expose skill catalog", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const catalogRes = await fetch(`${baseUrl}/api/users/skills/catalog`);
    assert.equal(catalogRes.status, 200);
    const catalogJson = await catalogRes.json();
    assert.ok(Array.isArray(catalogJson.catalog.categories));
    assert.ok(catalogJson.catalog.commonSkills.length > 10);

    const profileRes = await fetch(`${baseUrl}/api/users/profile`);
    assert.equal(profileRes.status, 401);

    const updateRes = await fetch(`${baseUrl}/api/users/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bio: "Unauthorized" }),
    });
    assert.equal(updateRes.status, 401);

    // Invalid token rejected on public profile route
    const badToken = jwt.sign({ id: "bad" }, "wrong-secret");
    const publicRes = await fetch(`${baseUrl}/api/users/507f1f77bcf86cd799439011`, {
      headers: { Authorization: `Bearer ${badToken}` },
    });
    assert.equal(publicRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
