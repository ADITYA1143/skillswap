import { useState } from "react";
import { Star, X } from "lucide-react";
import API from "../services/api";

function StarPicker({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${label} ${star} stars`}
            className="p-1 rounded hover:scale-110 transition"
          >
            <Star
              className={`h-5 w-5 ${
                star <= value
                  ? "fill-amberwarm-400 text-amberwarm-400"
                  : "text-line-strong"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function ReviewModal({ session, onClose, onSuccess }) {
  const peer =
    session?.myRole === "mentor" ? session?.learner : session?.mentor;

  const [rating, setRating] = useState(5);
  const [teachingQuality, setTeachingQuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!session) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await API.post("/reviews", {
        sessionId: session.id,
        rating,
        teachingQuality,
        communication,
        comment: comment.trim(),
      });
      onSuccess?.(session.id, res.data.message);
      onClose?.();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="glass-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-surface border border-line shadow-popover overflow-hidden animate-scale-in">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2
            id="review-modal-title"
            className="font-display text-lg font-bold text-ink"
          >
            Review Session with {peer?.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-sm text-semantic-error dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="rounded-xl bg-canvas border border-line p-3 text-xs text-ink-secondary">
            Session: <strong className="text-ink">{session.title}</strong> (
            {session.skill})
          </div>

          <div className="space-y-3">
            <StarPicker
              label="Overall Rating"
              value={rating}
              onChange={setRating}
            />
            <StarPicker
              label="Teaching Quality"
              value={teachingQuality}
              onChange={setTeachingQuality}
            />
            <StarPicker
              label="Communication"
              value={communication}
              onChange={setCommunication}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-ink">
                Written feedback (optional)
              </label>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {comment.length}/600
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={600}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share how your session with ${peer?.name?.split(" ")[0]} went...`}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 disabled:opacity-60 shadow-xs transition"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
