import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";
import { normalizeSkillName } from "../utils/skillCatalog.js";

/**
 * Finds a matching skill entry from a user's `skillsOffered` array using
 * normalized comparison.
 */
export const findOfferedSkill = (user, skillName) => {
  const target = normalizeSkillName(skillName);
  if (!target || !Array.isArray(user?.skillsOffered)) return null;

  return (
    user.skillsOffered.find(
      (s) => (s.normalizedName || normalizeSkillName(s.name)) === target
    ) || null
  );
};

/**
 * Validates business rules before creating a SkillExchangeRequest.
 */
export const validateRequestCreation = ({
  sender,
  receiver,
  offeredSkillName,
  requestedSkillName,
  message = "",
  existingConnection = null,
  existingPendingRequest = null,
}) => {
  if (!sender || !receiver) {
    throw new AppError("Both sender and receiver are required.", 404, {
      code: "USER_NOT_FOUND",
    });
  }

  if (String(sender._id) === String(receiver._id)) {
    throw new AppError("You cannot send a skill exchange request to yourself.", 400, {
      code: "SELF_REQUEST",
    });
  }

  if (existingConnection && existingConnection.status === "Active") {
    throw new AppError("You are already connected with this user.", 409, {
      code: "ALREADY_CONNECTED",
    });
  }

  if (existingPendingRequest) {
    const isOutgoing =
      String(existingPendingRequest.sender) === String(sender._id);
    throw new AppError(
      isOutgoing
        ? "You already have a pending skill exchange request to this user."
        : "This user has already sent you a pending request. Check your incoming requests to respond.",
      409,
      { code: "DUPLICATE_REQUEST" }
    );
  }

  const senderSkill = findOfferedSkill(sender, offeredSkillName);
  if (!senderSkill) {
    throw new AppError(
      "You can only offer a skill that is currently listed in your Offered Skills.",
      400,
      { code: "INVALID_OFFERED_SKILL" }
    );
  }

  const receiverSkill = findOfferedSkill(receiver, requestedSkillName);
  if (!receiverSkill) {
    throw new AppError(
      "The selected skill is not listed in the recipient's Offered Skills.",
      400,
      { code: "INVALID_REQUESTED_SKILL" }
    );
  }

  const cleanedMessage =
    typeof message === "string" ? message.trim().slice(0, 500) : "";

  return {
    offeredSkill: {
      name: senderSkill.name,
      normalizedName:
        senderSkill.normalizedName || normalizeSkillName(senderSkill.name),
      category: senderSkill.category || "Other",
    },
    requestedSkill: {
      name: receiverSkill.name,
      normalizedName:
        receiverSkill.normalizedName || normalizeSkillName(receiverSkill.name),
      category: receiverSkill.category || "Other",
    },
    message: cleanedMessage,
  };
};

/**
 * Validates role authorization and status transition rules for a request action.
 */
export const assertRequestTransition = ({ request, actorId, action }) => {
  if (!request) {
    throw new AppError("Skill exchange request not found.", 404, {
      code: "REQUEST_NOT_FOUND",
    });
  }

  const actor = String(actorId);
  const senderId = String(request.sender?._id || request.sender);
  const receiverId = String(request.receiver?._id || request.receiver);

  if (action === "accept" || action === "reject") {
    if (actor !== receiverId) {
      throw new AppError(
        "Only the recipient can accept or reject this request.",
        403,
        { code: "FORBIDDEN" }
      );
    }
  } else if (action === "cancel") {
    if (actor !== senderId) {
      throw new AppError(
        "Only the sender can cancel this request.",
        403,
        { code: "FORBIDDEN" }
      );
    }
  } else {
    throw new AppError("Unsupported request action.", 400);
  }

  if (request.status !== "Pending") {
    throw new AppError(
      `Cannot ${action} a request that is already ${request.status}.`,
      409,
      { code: "INVALID_STATUS_TRANSITION" }
    );
  }
};

/**
 * Builds a Map<otherUserId, { status, requestId }> for quick labeling in
 * Matches, Explore, and PublicProfile views.
 */
export const buildRelationshipStatusMap = async ({
  userId,
  ConnectionModel,
  RequestModel,
}) => {
  const statusMap = new Map();
  const me = String(userId);

  const [activeConnections, pendingRequests] = await Promise.all([
    ConnectionModel.find({ users: userId, status: "Active" })
      .select("users")
      .lean(),
    RequestModel.find({
      status: "Pending",
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .select("sender receiver")
      .lean(),
  ]);

  for (const req of pendingRequests) {
    const senderId = String(req.sender);
    const receiverId = String(req.receiver);
    if (senderId === me) {
      statusMap.set(receiverId, "pending_sent");
    } else if (receiverId === me) {
      statusMap.set(senderId, "pending_received");
    }
  }

  for (const conn of activeConnections) {
    for (const participant of conn.users || []) {
      const otherId = String(participant);
      if (otherId !== me) {
        statusMap.set(otherId, "connected");
      }
    }
  }

  return statusMap;
};

export const formatRequestDocument = (doc) => {
  if (!doc) return null;
  const senderObj =
    doc.sender && typeof doc.sender === "object" && doc.sender.name
      ? formatPublicUser(doc.sender)
      : { id: String(doc.sender) };
  const receiverObj =
    doc.receiver && typeof doc.receiver === "object" && doc.receiver.name
      ? formatPublicUser(doc.receiver)
      : { id: String(doc.receiver) };

  return {
    id: String(doc._id),
    _id: String(doc._id),
    sender: senderObj,
    receiver: receiverObj,
    offeredSkill: doc.offeredSkill,
    requestedSkill: doc.requestedSkill,
    message: doc.message || "",
    status: doc.status,
    respondedAt: doc.respondedAt || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};
