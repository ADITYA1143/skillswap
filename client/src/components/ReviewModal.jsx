import { useState } from "react";
import { Star, X } from "lucide-react";
import API from "../services/api";

function StarPicker({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium text-slate-700">{label}</span>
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
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="review-modal-title" className="text-lg font-bold text-slate-900">
            Review Session with {peer?.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-600">
            Session: <strong className="text-slate-900">{session.title}</strong>{" "}
            ({session.skill})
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Written feedback (optional)
              </label>
              <span className="text-xs text-slate-400">
                {comment.length}/600
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={600}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share how your session with ${peer?.name?.split(" ")[0]} went...`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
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
