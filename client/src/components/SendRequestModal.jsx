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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-request-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ArrowLeftRight className="h-5 w-5 text-indigo-600" />
            <h2
              id="send-request-title"
              className="text-lg font-bold text-slate-900"
            >
              Send Skill Exchange Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <Avatar name={targetUser.name} src={targetUser.avatar} size="md" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {targetUser.name}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {[targetUser.education, targetUser.institution]
                  .filter(Boolean)
                  .join(" · ") || targetUser.experienceLevel}
              </p>
            </div>
          </div>

          {!canSend ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm text-amber-900">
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
                    className="inline-block font-semibold text-indigo-700 hover:underline"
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
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skill you want to learn from {targetUser.name.split(" ")[0]}
                </label>
                <select
                  value={requestedSkillName}
                  onChange={(e) => setRequestedSkillName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                >
                  {theirOffered.map((skill) => (
                    <option key={skill._id || skill.name} value={skill.name}>
                      {skill.name} ({skill.proficiency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skill you are offering to teach
                </label>
                <select
                  value={offeredSkillName}
                  onChange={(e) => setOfferedSkillName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                >
                  {myOffered.map((skill) => (
                    <option key={skill._id || skill.name} value={skill.name}>
                      {skill.name} ({skill.proficiency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Personalized message (optional)
                  </label>
                  <span className="text-xs text-slate-400">
                    {message.length}/500
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${targetUser.name.split(" ")[0]}, I'd love to learn ${requestedSkillName} from you and help you with ${offeredSkillName}!`}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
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
