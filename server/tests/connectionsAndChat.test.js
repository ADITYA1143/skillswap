import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

import app from "../app.js";
import { initializeSocketServer } from "../socket/socketHandler.js";
import {
  assertConnectionParticipant,
  formatConnection,
} from "../services/connectionService.js";
import {
  assertConversationParticipant,
  formatConversation,
  formatMessage,
  validateMessageContent,
} from "../services/chatService.js";

const startAppServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test("connectionService enforces participant authorization and formats exchanged skills", () => {
  const conn = {
    _id: "conn-1",
    users: [
      { _id: "u1", name: "Alice", email: "alice@example.com" },
      { _id: "u2", name: "Bob", email: "bob@example.com" },
    ],
    exchangedSkills: [
      { mentor: "u1", learner: "u2", skillName: "React", category: "Web Development" },
      { mentor: "u2", learner: "u1", skillName: "Python", category: "Programming" },
    ],
    status: "Active",
    connectedAt: new Date("2026-12-01T10:00:00Z"),
  };

  assert.throws(
    () => assertConnectionParticipant(null, "u1"),
    (err) => err.statusCode === 404 && err.code === "CONNECTION_NOT_FOUND"
  );

  assert.throws(
    () => assertConnectionParticipant(conn, "u3"),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.doesNotThrow(() => assertConnectionParticipant(conn, "u1"));

  const formatted = formatConnection(conn, "u1");
  assert.equal(formatted.peer.name, "Bob");
  assert.equal("email" in formatted.peer, false);
  assert.equal(formatted.exchangedSkills[0].roleForMe, "teaching");
  assert.equal(formatted.exchangedSkills[1].roleForMe, "learning");
});

test("chatService validates message content and enforces conversation membership", () => {
  const conv = {
    _id: "conv-1",
    participants: [
      { _id: "u1", name: "Alice" },
      { _id: "u2", name: "Bob" },
    ],
    connection: "conn-1",
    lastMessage: { text: "Hi Bob!", sender: "u1", sentAt: new Date() },
    lastMessageAt: new Date(),
  };

  assert.throws(
    () => assertConversationParticipant(conv, "u3"),
    (err) => err.statusCode === 403 && err.code === "FORBIDDEN"
  );

  assert.throws(
    () => validateMessageContent("   "),
    (err) => err.statusCode === 400 && err.code === "EMPTY_MESSAGE"
  );

  assert.throws(
    () => validateMessageContent("a".repeat(2001)),
    (err) => err.statusCode === 400 && err.code === "MESSAGE_TOO_LONG"
  );

  assert.equal(validateMessageContent("  Hello!  "), "Hello!");

  const formattedConv = formatConversation(conv, "u1", { unreadCount: 2 });
  assert.equal(formattedConv.peer.name, "Bob");
  assert.equal(formattedConv.unreadCount, 2);

  const formattedMsg = formatMessage({
    _id: "m1",
    conversation: "conv-1",
    sender: "u1",
    content: "Hello!",
    readBy: ["u1"],
    createdAt: new Date(),
  });
  assert.equal(formattedMsg.senderId, "u1");
  assert.equal(formattedMsg.conversationId, "conv-1");
});

test("connections, conversations, and messages HTTP routes require authentication", async () => {
  const { server, baseUrl } = await startAppServer();

  try {
    const r1 = await fetch(`${baseUrl}/api/connections`);
    assert.equal(r1.status, 401);

    const r2 = await fetch(`${baseUrl}/api/conversations`);
    assert.equal(r2.status, 401);

    const r3 = await fetch(`${baseUrl}/api/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId: "507f1f77bcf86cd799439011" }),
    });
    assert.equal(r3.status, 401);

    const r4 = await fetch(
      `${baseUrl}/api/messages/507f1f77bcf86cd799439011`
    );
    assert.equal(r4.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Socket.IO handshake rejects unauthenticated clients", async () => {
  const httpServer = http.createServer(app);
  const io = initializeSocketServer(httpServer);

  await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const { port } = httpServer.address();
  const baseUrl = `http://127.0.0.1:${port}/socket.io/?EIO=4&transport=polling`;

  try {
    // 1. Open Engine.IO session
    const openRes = await fetch(baseUrl);
    assert.equal(openRes.status, 200);
    const openBody = await openRes.text();
    const { sid } = JSON.parse(openBody.slice(1));
    assert.ok(sid);

    // 2. Attempt Socket.IO namespace connect without auth token ("40")
    const connectRes = await fetch(`${baseUrl}&sid=${sid}`, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: "40",
    });
    assert.equal(connectRes.status, 200);

    // 3. Poll response -> Socket.IO CONNECT_ERROR packet ("44{...}")
    const pollRes = await fetch(`${baseUrl}&sid=${sid}`);
    const pollBody = await pollRes.text();
    assert.match(pollBody, /^44/);
    assert.match(pollBody, /Authentication required/i);
  } finally {
    await new Promise((resolve) => io.close(resolve));
  }
});
