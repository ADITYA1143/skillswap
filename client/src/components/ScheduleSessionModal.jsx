import { useMemo, useState } from "react";
import { Calendar, Clock, Video, X } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";

const getLocalDefaults = (isoDate) => {
  const base = isoDate
    ? new Date(isoDate)
    : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const date = `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(
    base.getDate()
  )}`;
  const time = isoDate
    ? `${pad(base.getHours())}:${pad(base.getMinutes())}`
    : "18:00";
  return { date, time };
};

function ScheduleSessionModal({
  connections = [],
  initialConnection = null,
  rescheduleSession = null,
  onClose,
  onSuccess,
}) {
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id || "";
  const isReschedule = Boolean(rescheduleSession);

  const detectedTimezone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    []
  );

  const defaultConn =
    initialConnection ||
    (connections.length > 0 ? connections[0] : null);

  const initialDefaults = getLocalDefaults(rescheduleSession?.scheduledAt);

  const [connectionId, setConnectionId] = useState(
    defaultConn?.id || rescheduleSession?.connectionId || ""
  );

  const activeConnection = useMemo(
    () => connections.find((c) => c.id === connectionId) || defaultConn,
    [connections, connectionId, defaultConn]
  );

  const defaultSkill =
    rescheduleSession?.skill ||
    activeConnection?.exchangedSkills?.[0]?.skillName ||
    "";
  const defaultMentorId =
    rescheduleSession?.mentor?.id ||
    activeConnection?.exchangedSkills?.[0]?.mentorId ||
    currentUserId;

  const [title, setTitle] = useState(
    rescheduleSession?.title ||
      (defaultSkill ? `${defaultSkill} Learning Session` : "")
  );
  const [skill, setSkill] = useState(defaultSkill);
  const [mentorId, setMentorId] = useState(defaultMentorId);
  const [date, setDate] = useState(initialDefaults.date);
  const [time, setTime] = useState(initialDefaults.time);
  const [durationMinutes, setDurationMinutes] = useState(
    rescheduleSession?.durationMinutes || 60
  );
  const [meetingLink, setMeetingLink] = useState(
    rescheduleSession?.meetingLink || ""
  );
  const [description, setDescription] = useState(
    rescheduleSession?.description || ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleConnectionChange = (nextId) => {
    setConnectionId(nextId);
    const picked = connections.find((c) => c.id === nextId);
    const firstSkill = picked?.exchangedSkills?.[0];
    if (firstSkill) {
      setSkill(firstSkill.skillName);
      setMentorId(firstSkill.mentorId);
      setTitle(`${firstSkill.skillName} Learning Session`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const combined = new Date(`${date}T${time}`);
    if (Number.isNaN(combined.getTime())) {
      setError("Please select a valid date and time.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        scheduledAt: combined.toISOString(),
        timezone: detectedTimezone,
        durationMinutes: Number(durationMinutes),
        meetingLink: meetingLink.trim(),
        description: description.trim(),
      };

      const res = isReschedule
        ? await API.patch(
            `/sessions/${rescheduleSession.id}/reschedule`,
            payload
          )
        : await API.post("/sessions", {
            ...payload,
            connectionId,
            mentorId,
            title: title.trim(),
            skill: skill.trim(),
          });

      onSuccess?.(res.data.session, res.data.message);
      onClose?.();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save learning session."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const peer = activeConnection?.peer;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-session-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-indigo-600" />
            <h2
              id="schedule-session-title"
              className="text-lg font-bold text-slate-900"
            >
              {isReschedule
                ? "Reschedule Learning Session"
                : "Propose Learning Session"}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {!isReschedule && connections.length > 0 && !initialConnection && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Learning Partner
              </label>
              <select
                value={connectionId}
                onChange={(e) => handleConnectionChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                {connections.map((conn) => (
                  <option key={conn.id} value={conn.id}>
                    {conn.peer?.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isReschedule && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Session title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., React Hooks Deep Dive"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Skill being taught
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={skill}
                    onChange={(e) => setSkill(e.target.value)}
                    placeholder="e.g., React"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Session mentor
                  </label>
                  <select
                    value={mentorId}
                    onChange={(e) => setMentorId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    <option value={currentUserId}>I will mentor ({user?.name})</option>
                    {peer && (
                      <option value={peer.id || peer._id}>
                        {peer.name} will mentor
                      </option>
                    )}
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Time
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
                <option value={90}>90 mins</option>
                <option value={120}>120 mins</option>
              </select>
            </div>
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Scheduled in your local timezone: <strong>{detectedTimezone}</strong>
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Meeting link (Google Meet, Zoom, etc. — optional)
            </label>
            <div className="relative">
              <Video className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Agenda / Topics to cover (optional)
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline what you'd like to focus on during this session..."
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
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              {submitting
                ? "Saving..."
                : isReschedule
                ? "Send Reschedule"
                : "Propose Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ScheduleSessionModal;
