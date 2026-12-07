import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";

/**
 * Ensures the requesting user is a participant in the given Connection document.
 */
export const assertConnectionParticipant = (connection, userId) => {
  if (!connection) {
    throw new AppError("Connection not found.", 404, {
      code: "CONNECTION_NOT_FOUND",
    });
  }

  const me = String(userId);
  const isParticipant = (connection.users || []).some(
    (u) => String(u?._id || u) === me
  );

  if (!isParticipant) {
    throw new AppError(
      "You are not authorized to access this connection.",
      403,
      { code: "FORBIDDEN" }
    );
  }
};

export const formatConnection = (connection, currentUserId) => {
  const me = String(currentUserId);
  const users = connection.users || [];
  const peerDoc = users.find((u) => String(u?._id || u) !== me) || null;
  const peer =
    peerDoc && typeof peerDoc === "object" && peerDoc.name
      ? formatPublicUser(peerDoc)
      : peerDoc
      ? { id: String(peerDoc) }
      : null;

  const exchangedSkills = (connection.exchangedSkills || []).map((entry) => ({
    mentorId: String(entry.mentor?._id || entry.mentor),
    learnerId: String(entry.learner?._id || entry.learner),
    skillName: entry.skillName,
    category: entry.category || "Other",
    roleForMe:
      String(entry.mentor?._id || entry.mentor) === me ? "teaching" : "learning",
  }));

  return {
    id: String(connection._id),
    _id: String(connection._id),
    peer,
    exchangedSkills,
    status: connection.status,
    connectedAt: connection.connectedAt || connection.createdAt,
    endedAt: connection.endedAt || null,
    createdAt: connection.createdAt,
  };
};
