import { Link } from "react-router-dom";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import Avatar from "./Avatar";
import Badge from "./Badge";

const STATUS_VARIANT = {
  Proposed: "amber",
  Confirmed: "cobalt",
  Completed: "success",
  Cancelled: "neutral",
};

function SessionCard({
  session,
  busyId = null,
  onAccept,
  onReschedule,
  onComplete,
  onCancel,
  onLeaveReview,
}) {
  const peer =
    session.myRole === "mentor" ? session.learner : session.mentor;
  const isBusy = busyId === session.id;
  const statusVariant = STATUS_VARIANT[session.status] || "amber";

  const formattedDateTime = session.scheduledAt
    ? new Date(session.scheduledAt).toLocaleString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-shadow space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar name={peer?.name} src={peer?.avatar} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-ink truncate">
                {session.title}
              </h3>
              <Badge variant={statusVariant} size="sm" dot>
                {session.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-secondary">
              With{" "}
              <Link
                to={`/users/${peer?.id || peer?._id}`}
                className="font-semibold text-ink hover:text-cobalt-700 dark:hover:text-cobalt-300"
              >
                {peer?.name}
              </Link>{" "}
              ·{" "}
              <span
                className={`font-semibold ${
                  session.myRole === "mentor"
                    ? "text-cobalt-700 dark:text-cobalt-300"
                    : "text-botanical-700 dark:text-botanical-300"
                }`}
              >
                {session.myRole === "mentor"
                  ? `You teach ${session.skill}`
                  : `You learn ${session.skill}`}
              </span>
            </p>
          </div>
        </div>

        <Badge variant="neutral" size="md" className="shrink-0 self-start">
          {session.skill}
        </Badge>
      </div>

      {/* Time & Link Info */}
      <div className="rounded-xl bg-canvas border border-line p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums">
            <Calendar className="h-4 w-4 text-cobalt-700 dark:text-cobalt-400" />
            {formattedDateTime}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-secondary font-mono tabular-nums">
            <Clock className="h-4 w-4 text-ink-muted" />
            {session.durationMinutes} mins ({session.timezone})
          </span>
        </div>

        {session.meetingLink && (
          <a
            href={session.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
          >
            Join Meeting
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {session.description && (
        <p className="text-sm text-ink-secondary leading-relaxed">
          {session.description}
        </p>
      )}

      {/* Actions */}
      <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-ink-secondary">
          {session.status === "Proposed" && !session.canConfirm && (
            <span>Waiting for {peer?.name?.split(" ")[0]} to confirm</span>
          )}
          {session.status === "Completed" && session.hasReviewed && (
            <span className="inline-flex items-center gap-1 text-semantic-success dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Feedback submitted
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {session.status === "Proposed" && session.canConfirm && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onAccept?.(session.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 disabled:opacity-60 shadow-xs transition"
            >
              <Check className="h-3.5 w-3.5" />
              Confirm
            </button>
          )}

          {session.status === "Confirmed" && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onComplete?.(session.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-semantic-success hover:bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60 shadow-xs transition"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Completed
            </button>
          )}

          {["Proposed", "Confirmed"].includes(session.status) && (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onReschedule?.(session)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-60 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onCancel?.(session.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-red-50 hover:text-semantic-error hover:border-red-200 dark:hover:bg-red-950/60 dark:hover:text-red-300 dark:hover:border-red-800 disabled:opacity-60 transition"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            </>
          )}

          {session.status === "Completed" && !session.hasReviewed && (
            <button
              type="button"
              onClick={() => onLeaveReview?.(session)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amberwarm-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amberwarm-800 shadow-xs transition"
            >
              <Star className="h-3.5 w-3.5" />
              Leave Review
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default SessionCard;
