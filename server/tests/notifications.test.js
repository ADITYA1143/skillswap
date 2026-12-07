import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import {
  assertNotificationRecipient,
  createAndEmitNotification,
  syncUpcomingSessionReminders,
} from "../services/notificationService.js";

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test("createAndEmitNotification skips self-notifications and emits to recipient room", async () => {
  const skipped = await createAndEmitNotification({
    recipientId: "u1",
    actorId: "u1",
    type: "new_message",
    title: "Self",
    message: "Ignore me",
  });
  assert.equal(skipped, null);

  const emitted = [];
  const mockIo = {
    to: (room) => ({
      emit: (event, payload) => emitted.push({ room, event, payload }),
    }),
  };

  const mockModel = {
    create: async (doc) => ({
      _id: "notif-1",
      ...doc,
      createdAt: new Date("2026-12-07T10:00:00Z"),
    }),
  };

  const result = await createAndEmitNotification({
    recipientId: "u2",
    actorId: "u1",
    type: "request_received",
    title: "New Request",
    message: "Alice wants to swap React for Python.",
    link: "/requests",
    io: mockIo,
    NotificationModel: mockModel,
  });

  assert.equal(result.id, "notif-1");
  assert.equal(result.recipientId, "u2");
  assert.equal(emitted.length, 1);
  assert.equal(emitted[0].room, "user:u2");
  assert.equal(emitted[0].event, "notification:new");
});

test("assertNotificationRecipient enforces ownership", () => {
  assert.throws(
    () => assertNotificationRecipient(null, "u1"),
    (err) => err.statusCode === 404 && err.code === "NOTIFICATION_NOT_FOUND"
  );

  assert.throws(
    () => assertNotificationRecipient({ recipient: "u2" }, "u1"),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.doesNotThrow(() =>
    assertNotificationRecipient({ recipient: "u1" }, "u1")
  );
});

test("syncUpcomingSessionReminders creates reminders once per session", async () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const createdDocs = [];

  const mockSessionModel = {
    find: () => ({
      select: () => ({
        lean: async () => [
          {
            _id: "sess-1",
            title: "React Hooks",
            skill: "React",
            scheduledAt: new Date("2026-12-07T13:00:00Z"),
          },
          {
            _id: "sess-2",
            title: "Python Basics",
            skill: "Python",
            scheduledAt: new Date("2026-12-07T18:00:00Z"),
          },
        ],
      }),
    }),
  };

  const mockNotificationModel = {
    find: () => ({
      select: () => ({
        lean: async () => [{ resourceId: "sess-1" }], // sess-1 already reminded
      }),
    }),
    create: async (doc) => {
      const saved = { _id: `notif-${createdDocs.length + 1}`, ...doc };
      createdDocs.push(saved);
      return saved;
    },
  };

  const created = await syncUpcomingSessionReminders({
    userId: "u1",
    now,
    SessionModel: mockSessionModel,
    NotificationModel: mockNotificationModel,
  });

  assert.equal(created.length, 1);
  assert.equal(created[0].resourceId, "sess-2");
  assert.equal(created[0].type, "session_reminder");
});

test("notification routes require authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const r1 = await fetch(`${baseUrl}/api/notifications`);
    assert.equal(r1.status, 401);

    const r2 = await fetch(`${baseUrl}/api/notifications/read-all`, {
      method: "PATCH",
    });
    assert.equal(r2.status, 401);

    const r3 = await fetch(
      `${baseUrl}/api/notifications/507f1f77bcf86cd799439011/read`,
      { method: "PATCH" }
    );
    assert.equal(r3.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
