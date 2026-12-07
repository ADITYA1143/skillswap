import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";

/**
 * Verifies that `userId` is one of the conversation's participants.
 */
export const assertConversationParticipant = (conversation, userId) => {
  if (!conversation) {
    throw new AppError("Conversation not found.", 404, {
      code: "CONVERSATION_NOT_FOUND",
    });
  }

  const me = String(userId);
  const isMember = (conversation.participants || []).some(
    (p) => String(p?._id || p) === me
  );

  if (!isMember) {
    throw new AppError(
      "You are not authorized to access this conversation.",
      403,
      { code: "FORBIDDEN" }
    );
  }
};

export const validateMessageContent = (content) => {
  const trimmed = typeof content === "string" ? content.trim() : "";
  if (!trimmed) {
    throw new AppError("Message cannot be empty.", 400, {
      code: "EMPTY_MESSAGE",
    });
  }
  if (trimmed.length > 2000) {
    throw new AppError("Message cannot exceed 2000 characters.", 400, {
      code: "MESSAGE_TOO_LONG",
    });
  }
  return trimmed;
};

export const formatMessage = (msg) => {
  const senderId = String(msg.sender?._id || msg.sender);
  const senderName =
    typeof msg.sender === "object" && msg.sender?.name
      ? msg.sender.name
      : undefined;

  return {
    id: String(msg._id),
    _id: String(msg._id),
    conversationId: String(msg.conversation),
    senderId,
    ...(senderName ? { senderName } : {}),
    content: msg.content,
    readBy: (msg.readBy || []).map((id) => String(id)),
    createdAt: msg.createdAt,
  };
};

export const formatConversation = (
  conversation,
  currentUserId,
  { unreadCount = 0, connectionStatus = "Active" } = {}
) => {
  const me = String(currentUserId);
  const peerDoc = (conversation.participants || []).find(
    (p) => String(p?._id || p) !== me
  );

  const peer =
    peerDoc && typeof peerDoc === "object" && peerDoc.name
      ? formatPublicUser(peerDoc)
      : peerDoc
      ? { id: String(peerDoc) }
      : null;

  return {
    id: String(conversation._id),
    _id: String(conversation._id),
    peer,
    connectionId: conversation.connection
      ? String(conversation.connection?._id || conversation.connection)
      : null,
    connectionStatus,
    lastMessage: conversation.lastMessage?.text
      ? {
          text: conversation.lastMessage.text,
          senderId: conversation.lastMessage.sender
            ? String(conversation.lastMessage.sender)
            : null,
          sentAt: conversation.lastMessage.sentAt || conversation.lastMessageAt,
        }
      : null,
    lastMessageAt: conversation.lastMessageAt || conversation.updatedAt,
    unreadCount,
  };
};
