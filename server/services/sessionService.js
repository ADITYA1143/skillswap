import AppError from "../utils/AppError.js";
import { formatPublicUser } from "../utils/profileUtils.js";

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const validateSessionProposal = ({
  connection,
  proposerId,
  mentorId,
  title,
  skill,
  scheduledAt,
  timezone = "UTC",
  durationMinutes = 60,
  meetingLink = "",
  description = "",
  now = new Date(),
}) => {
  if (!connection) {
    throw new AppError("Connection not found.", 404, {
      code: "CONNECTION_NOT_FOUND",
    });
  }

  const participants = (connection.users || []).map((u) =>
    String(u?._id || u)
  );
  const actor = String(proposerId);
  if (!participants.includes(actor)) {
    throw new AppError(
      "You can only schedule sessions with your own connections.",
      403,
      { code: "FORBIDDEN" }
    );
  }

  if (connection.status !== "Active") {
    throw new AppError(
      "Cannot schedule sessions on an ended connection.",
      403,
      { code: "CONNECTION_INACTIVE" }
    );
  }

  const peerId = participants.find((id) => id !== actor);
  const resolvedMentorId = mentorId ? String(mentorId) : actor;
  if (!participants.includes(resolvedMentorId)) {
    throw new AppError("Mentor must be one of the connected participants.", 400, {
      code: "INVALID_PARTICIPANTS",
    });
  }
  const resolvedLearnerId = participants.find((id) => id !== resolvedMentorId);
  if (!resolvedLearnerId || resolvedLearnerId === resolvedMentorId) {
    throw new AppError("Mentor and learner must be different users.", 400, {
      code: "INVALID_PARTICIPANTS",
    });
  }

  const cleanTitle = typeof title === "string" ? title.trim() : "";
  if (cleanTitle.length < 3 || cleanTitle.length > 120) {
    throw new AppError(
      "Session title must be between 3 and 120 characters.",
      400,
      { code: "VALIDATION_ERROR" }
    );
  }

  const cleanSkill = typeof skill === "string" ? skill.trim() : "";
  if (!cleanSkill || cleanSkill.length > 60) {
    throw new AppError("Please specify the skill for this session.", 400, {
      code: "VALIDATION_ERROR",
    });
  }

  const parsedDate = new Date(scheduledAt);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError("Please provide a valid session date and time.", 400, {
      code: "INVALID_DATE",
    });
  }
  if (parsedDate.getTime() <= now.getTime() - 60_000) {
    throw new AppError("Session must be scheduled for a future time.", 400, {
      code: "PAST_DATE",
    });
  }

  const parsedDuration = Number(durationMinutes);
  if (
    !Number.isFinite(parsedDuration) ||
    parsedDuration < 15 ||
    parsedDuration > 240
  ) {
    throw new AppError(
      "Duration must be between 15 and 240 minutes.",
      400,
      { code: "INVALID_DURATION" }
    );
  }

  const cleanLink = typeof meetingLink === "string" ? meetingLink.trim() : "";
  if (cleanLink && !isValidHttpUrl(cleanLink)) {
    throw new AppError("Meeting link must be a valid http(s) URL.", 400, {
      code: "INVALID_MEETING_LINK",
    });
  }

  const cleanDescription =
    typeof description === "string" ? description.trim().slice(0, 500) : "";

  return {
    participants: [actor, peerId],
    proposer: actor,
    mentor: resolvedMentorId,
    learner: resolvedLearnerId,
    title: cleanTitle,
    skill: cleanSkill,
    scheduledAt: parsedDate,
    timezone:
      typeof timezone === "string" && timezone.trim()
        ? timezone.trim().slice(0, 80)
        : "UTC",
    durationMinutes: parsedDuration,
    meetingLink: cleanLink,
    description: cleanDescription,
  };
};

export const assertSessionAction = ({ session, actorId, action }) => {
  if (!session) {
    throw new AppError("Learning session not found.", 404, {
      code: "SESSION_NOT_FOUND",
    });
  }

  const actor = String(actorId);
  const isParticipant = (session.participants || []).some(
    (p) => String(p?._id || p) === actor
  );
  if (!isParticipant) {
    throw new AppError(
      "You are not authorized to access this session.",
      403,
      { code: "FORBIDDEN" }
    );
  }

  const proposerId = String(session.proposer?._id || session.proposer);

  if (action === "accept") {
    if (session.status !== "Proposed") {
      throw new AppError(
        `Cannot accept a session with status ${session.status}.`,
        409,
        { code: "INVALID_STATUS_TRANSITION" }
      );
    }
    if (actor === proposerId) {
      throw new AppError(
        "The other participant must confirm your proposed session.",
        403,
        { code: "CANNOT_SELF_CONFIRM" }
      );
    }
  } else if (action === "reschedule") {
    if (!["Proposed", "Confirmed"].includes(session.status)) {
      throw new AppError(
        `Cannot reschedule a ${session.status.toLowerCase()} session.`,
        409,
        { code: "INVALID_STATUS_TRANSITION" }
      );
    }
  } else if (action === "complete") {
    if (session.status !== "Confirmed") {
      throw new AppError(
        "Only confirmed sessions can be marked as completed.",
        409,
        { code: "INVALID_STATUS_TRANSITION" }
      );
    }
  } else if (action === "cancel") {
    if (!["Proposed", "Confirmed"].includes(session.status)) {
      throw new AppError(
        `Cannot cancel a ${session.status.toLowerCase()} session.`,
        409,
        { code: "INVALID_STATUS_TRANSITION" }
      );
    }
  } else {
    throw new AppError("Unsupported session action.", 400);
  }
};

export const formatSession = (
  session,
  currentUserId,
  { reviewedSessionIds = new Set() } = {}
) => {
  const me = String(currentUserId);
  const mentorObj =
    session.mentor && typeof session.mentor === "object" && session.mentor.name
      ? formatPublicUser(session.mentor)
      : { id: String(session.mentor) };
  const learnerObj =
    session.learner &&
    typeof session.learner === "object" &&
    session.learner.name
      ? formatPublicUser(session.learner)
      : { id: String(session.learner) };

  const mentorId = String(session.mentor?._id || session.mentor);
  const proposerId = String(session.proposer?._id || session.proposer);

  return {
    id: String(session._id),
    _id: String(session._id),
    connectionId: String(session.connection),
    mentor: mentorObj,
    learner: learnerObj,
    proposerId,
    myRole: mentorId === me ? "mentor" : "learner",
    canConfirm: session.status === "Proposed" && proposerId !== me,
    hasReviewed: reviewedSessionIds.has(String(session._id)),
    title: session.title,
    skill: session.skill,
    scheduledAt: session.scheduledAt,
    timezone: session.timezone || "UTC",
    durationMinutes: session.durationMinutes,
    meetingLink: session.meetingLink || "",
    description: session.description || "",
    status: session.status,
    completedAt: session.completedAt || null,
    cancelReason: session.cancelReason || "",
    createdAt: session.createdAt,
  };
};
