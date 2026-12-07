import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import Avatar from "./Avatar";
import Badge from "./Badge";

const STATUS_VARIANT = {
  Pending: "amber",
  Accepted: "success",
  Rejected: "error",
  Cancelled: "neutral",
};

function RequestCard({
  request,
  direction = "incoming",
  onAccept,
  onReject,
  onCancel,
  busyId = null,
}) {
  const peer = direction === "incoming" ? request.sender : request.receiver;
  const isBusy = busyId === request.id;
  const badgeVariant = STATUS_VARIANT[request.status] || "amber";

  const formattedDate = request.createdAt
    ? new Date(request.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-card hover:shadow-card-hover transition-shadow space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar name={peer?.name} src={peer?.avatar} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/users/${peer?.id || peer?._id}`}
                className="font-display text-base font-bold text-ink hover:text-cobalt-700 dark:hover:text-cobalt-300 truncate"
              >
                {peer?.name}
              </Link>
              <Badge variant={badgeVariant} size="sm" dot>
                {request.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {[peer?.education, peer?.institution, formattedDate]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <Link
          to={`/users/${peer?.id || peer?._id}`}
          className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline shrink-0"
        >
          View Profile
        </Link>
      </div>

      {/* Exchange Details */}
      <div className="rounded-xl bg-canvas border border-line p-3.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
        <span className="font-medium text-ink-secondary">
          {direction === "incoming" ? "They offer:" : "You offer:"}
        </span>
        <span className="rounded-full bg-cobalt-100 dark:bg-cobalt-900/70 border border-cobalt-200 dark:border-cobalt-700 px-3 py-0.5 text-xs font-semibold text-cobalt-800 dark:text-cobalt-200">
          {request.offeredSkill?.name}
        </span>
        <ArrowRight className="h-4 w-4 text-ink-muted" />
        <span className="font-medium text-ink-secondary">To learn:</span>
        <span className="rounded-full bg-botanical-100 dark:bg-botanical-900/70 border border-botanical-200 dark:border-botanical-700 px-3 py-0.5 text-xs font-semibold text-botanical-800 dark:text-botanical-200">
          {request.requestedSkill?.name}
        </span>
      </div>

      {request.message && (
        <p className="text-sm text-ink-secondary bg-canvas/70 rounded-r-lg border-l-2 border-cobalt-500 pl-3 py-1.5">
          &ldquo;{request.message}&rdquo;
        </p>
      )}

      {/* Role Actions */}
      {request.status === "Pending" && (
        <div className="pt-2 border-t border-line flex flex-wrap items-center justify-end gap-2.5">
          {direction === "incoming" ? (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onReject?.(request.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-red-50 hover:text-semantic-error hover:border-red-200 dark:hover:bg-red-950/60 dark:hover:text-red-300 dark:hover:border-red-800 disabled:opacity-60 transition"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAccept?.(request.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 disabled:opacity-60 shadow-xs transition"
              >
                <Check className="h-3.5 w-3.5" />
                {isBusy ? "Processing..." : "Accept Exchange"}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onCancel?.(request.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-60 transition"
            >
              <X className="h-3.5 w-3.5" />
              {isBusy ? "Cancelling..." : "Cancel Request"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default RequestCard;
