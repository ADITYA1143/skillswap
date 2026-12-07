import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, Send, X } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Avatar from "./Avatar";

function SendRequestModal({
  targetUser,
  suggestedTeachMe = [],
  suggestedICanTeach = [],
  onClose,
  onSuccess,
}) {
  const { user: currentUser } = useAuth();
  const myOffered = currentUser?.skillsOffered || [];
  const theirOffered = targetUser?.skillsOffered || [];

  const defaultRequested =
    suggestedTeachMe[0]?.name || theirOffered[0]?.name || "";
  const defaultOffered =
    suggestedICanTeach[0]?.name || myOffered[0]?.name || "";

  const [requestedSkillName, setRequestedSkillName] = useState(defaultRequested);
  const [offeredSkillName, setOfferedSkillName] = useState(defaultOffered);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!targetUser) return null;

  const canSend = myOffered.length > 0 && theirOffered.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSend) return;

    setError("");
    setSubmitting(true);
    try {
      const res = await API.post("/requests", {
        receiverId: targetUser.id || targetUser._id,
        offeredSkillName,
        requestedSkillName,
        message: message.trim(),
      });
      onSuccess?.(res.data.request, targetUser.id || targetUser._id);
      onClose?.();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not send skill exchange request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="glass-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-request-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-surface border border-line shadow-popover overflow-hidden animate-scale-in">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ArrowLeftRight className="h-5 w-5 text-cobalt-700 dark:text-cobalt-400" />
            <h2
              id="send-request-title"
              className="font-display text-lg font-bold text-ink"
            >
              Send Skill Exchange Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3 rounded-xl bg-canvas border border-line p-3.5">
            <Avatar name={targetUser.name} src={targetUser.avatar} size="md" />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-ink truncate">
                {targetUser.name}
              </p>
              <p className="text-xs text-ink-secondary truncate">
                {[targetUser.education, targetUser.institution]
                  .filter(Boolean)
                  .join(" · ") || targetUser.experienceLevel}
              </p>
            </div>
          </div>

          {!canSend ? (
            <div className="rounded-xl border border-amberwarm-200 dark:border-amberwarm-800 bg-amberwarm-50 dark:bg-amberwarm-950/50 p-4 space-y-2 text-sm text-amberwarm-900 dark:text-amberwarm-200">
              {myOffered.length === 0 ? (
                <>
                  <p>
                    You need at least one skill in your{" "}
                    <strong>Offered Skills</strong> before sending an exchange
                    request.
                  </p>
                  <Link
                    to="/profile/edit"
                    onClick={onClose}
                    className="inline-block font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                  >
                    Add an offered skill →
                  </Link>
                </>
              ) : (
                <p>
                  {targetUser.name} hasn&apos;t listed any offered skills yet.
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-sm text-semantic-error dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Skill you want to learn from {targetUser.name.split(" ")[0]}
                </label>
                <select
                  value={requestedSkillName}
                  onChange={(e) => setRequestedSkillName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20"
                >
                  {theirOffered.map((skill) => (
                    <option key={skill._id || skill.name} value={skill.name}>
                      {skill.name} ({skill.proficiency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Skill you are offering to teach
                </label>
                <select
                  value={offeredSkillName}
                  onChange={(e) => setOfferedSkillName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20"
                >
                  {myOffered.map((skill) => (
                    <option key={skill._id || skill.name} value={skill.name}>
                      {skill.name} ({skill.proficiency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-ink">
                    Personalized message (optional)
                  </label>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {message.length}/500
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${targetUser.name.split(" ")[0]}, I'd love to learn ${requestedSkillName} from you and help you with ${offeredSkillName}!`}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 disabled:opacity-60 shadow-xs transition"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending..." : "Send Request"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default SendRequestModal;
