import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Plus } from "lucide-react";
import API from "../services/api";
import AppLayout from "../components/AppLayout";
import SessionCard from "../components/SessionCard";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import ReviewModal from "../components/ReviewModal";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Completed & Past" },
  { key: "all", label: "All Sessions" },
];

function Sessions() {
  const [filter, setFilter] = useState("upcoming");
  const [sessions, setSessions] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      API.get("/sessions", { params: { filter } }),
      API.get("/connections").catch(() => null),
    ])
      .then(([sessRes, connRes]) => {
        if (!isMounted) return;
        setSessions(sessRes.data?.sessions || []);
        if (connRes?.data?.connections) {
          setConnections(connRes.data.connections);
        }
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load learning sessions."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [filter, refreshTick]);

  const handleAction = async (sessionId, action) => {
    setBusyId(sessionId);
    setError("");
    setFeedback("");
    try {
      const res = await API.patch(`/sessions/${sessionId}/${action}`);
      setFeedback(res.data?.message || "Session updated.");
      setLoading(true);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${action} this session.`
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppLayout
      title="My Learning Sessions"
      subtitle="Schedule, confirm, complete, and review peer learning sessions"
    >
      <div className="space-y-6">
        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 flex items-center justify-between"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback("")}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setFilter(tab.key);
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  filter === tab.key
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {connections.length > 0 && (
            <button
              type="button"
              onClick={() => setShowScheduleModal(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <Plus className="h-4 w-4" />
              Propose Session
            </button>
          )}
        </div>

        {/* Sessions List */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Loading sessions...</p>
          </div>
        ) : sessions.length > 0 ? (
          <div className="space-y-4">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                busyId={busyId}
                onAccept={(id) => handleAction(id, "accept")}
                onReschedule={(s) => setRescheduleTarget(s)}
                onComplete={(id) => handleAction(id, "complete")}
                onCancel={(id) => handleAction(id, "cancel")}
                onLeaveReview={(s) => setReviewTarget(s)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <Calendar className="h-8 w-8 text-slate-400 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-900">
              No {filter === "all" ? "" : filter} sessions yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {connections.length > 0
                ? "Propose a learning session with one of your connected peers to get started."
                : "Connect with a learning partner first to propose and schedule learning sessions."}
            </p>
            <div className="pt-1 flex justify-center gap-3">
              {connections.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(true)}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Propose Session
                </button>
              ) : (
                <Link
                  to="/connections"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  View Connections
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {showScheduleModal && (
        <ScheduleSessionModal
          connections={connections}
          onClose={() => setShowScheduleModal(false)}
          onSuccess={(_sess, msg) => {
            setFeedback(msg || "Session proposed!");
            setLoading(true);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}

      {rescheduleTarget && (
        <ScheduleSessionModal
          rescheduleSession={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onSuccess={(_sess, msg) => {
            setFeedback(msg || "Session rescheduled!");
            setLoading(true);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}

      {reviewTarget && (
        <ReviewModal
          session={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSuccess={(_sessionId, msg) => {
            setFeedback(msg || "Review submitted!");
            setLoading(true);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}
    </AppLayout>
  );
}

export default Sessions;
