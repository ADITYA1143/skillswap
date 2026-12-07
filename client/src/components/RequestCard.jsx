import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import Avatar from "./Avatar";

const STATUS_BADGE = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Accepted: "bg-green-50 text-green-700 border-green-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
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
  const statusClass =
    STATUS_BADGE[request.status] || STATUS_BADGE.Pending;

  const formattedDate = request.createdAt
    ? new Date(request.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar name={peer?.name} src={peer?.avatar} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/users/${peer?.id || peer?._id}`}
                className="text-base font-bold text-slate-900 hover:text-indigo-600 truncate"
              >
                {peer?.name}
              </Link>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
              >
                {request.status}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {[peer?.education, peer?.institution, formattedDate]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <Link
          to={`/users/${peer?.id || peer?._id}`}
          className="text-xs font-semibold text-indigo-600 hover:underline shrink-0"
        >
          View Profile
        </Link>
      </div>

      {/* Exchange Details */}
      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
        <span className="font-medium text-slate-600">
          {direction === "incoming" ? "They offer:" : "You offer:"}
        </span>
        <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
          {request.offeredSkill?.name}
        </span>
        <ArrowRight className="h-4 w-4 text-slate-400" />
        <span className="font-medium text-slate-600">
          {direction === "incoming" ? "To learn:" : "To learn:"}
        </span>
        <span className="rounded-full bg-teal-100 px-3 py-0.5 text-xs font-semibold text-teal-800">
          {request.requestedSkill?.name}
        </span>
      </div>

      {request.message && (
        <p className="text-sm text-slate-700 bg-white border-l-2 border-indigo-300 pl-3 py-0.5">
          &ldquo;{request.message}&rdquo;
        </p>
      )}

      {/* Role Actions */}
      {request.status === "Pending" && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
          {direction === "incoming" ? (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onReject?.(request.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-60 transition"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAccept?.(request.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 transition"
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
