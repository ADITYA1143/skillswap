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

const STATUS_STYLES = {
  Proposed: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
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
  const statusClass =
    STATUS_STYLES[session.status] || STATUS_STYLES.Proposed;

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
    <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar name={peer?.name} src={peer?.avatar} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 truncate">
                {session.title}
              </h3>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
              >
                {session.status}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              With{" "}
              <Link
                to={`/users/${peer?.id || peer?._id}`}
                className="font-semibold text-slate-700 hover:text-indigo-600"
              >
                {peer?.name}
              </Link>{" "}
              ·{" "}
              <span className="font-medium text-indigo-700">
                {session.myRole === "mentor"
                  ? `You teach ${session.skill}`
                  : `You learn ${session.skill}`}
              </span>
            </p>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 shrink-0 self-start">
          {session.skill}
        </span>
      </div>

      {/* Time & Link Info */}
      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="h-4 w-4 text-indigo-600" />
            {formattedDateTime}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <Clock className="h-4 w-4 text-slate-400" />
            {session.durationMinutes} mins ({session.timezone})
          </span>
        </div>

        {session.meetingLink && (
          <a
            href={session.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
          >
            Join Meeting
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {session.description && (
        <p className="text-sm text-slate-600 leading-relaxed">
          {session.description}
        </p>
      )}

      {/* Actions */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-500">
          {session.status === "Proposed" && !session.canConfirm && (
            <span>Waiting for {peer?.name?.split(" ")[0]} to confirm</span>
          )}
          {session.status === "Completed" && session.hasReviewed && (
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onCancel?.(session.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-60"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-amberwarm-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amberwarm-800"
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
