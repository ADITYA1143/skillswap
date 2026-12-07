import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Plus } from "lucide-react";
import API from "../services/api";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import ReviewModal from "../components/ReviewModal";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import SessionCard from "../components/SessionCard";
import SkeletonLoader from "../components/SkeletonLoader";
import Tabs from "../components/Tabs";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Completed & Past" },
  { id: "all", label: "All Sessions" },
];

function Sessions() {
  const { showToast } = useToast();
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
      const msg = res.data?.message || "Session updated.";
      setFeedback(msg);
      showToast(msg, { type: "success" });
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
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-sm font-medium text-semantic-success dark:text-emerald-300 flex items-center justify-between gap-3"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback("")}
              className="text-xs font-semibold hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <ErrorState
            message={error}
            onRetry={() => {
              setLoading(true);
              setRefreshTick((t) => t + 1);
            }}
          />
        )}

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <Tabs
            tabs={TABS}
            activeTab={filter}
            onChange={(nextFilter) => {
              setLoading(true);
              setFilter(nextFilter);
            }}
          />

          {connections.length > 0 && (
            <Button onClick={() => setShowScheduleModal(true)}>
              <Plus className="h-4 w-4" />
              Propose Session
            </Button>
          )}
        </div>

        {/* Sessions List */}
        {loading ? (
          <SkeletonLoader count={3} columns="grid-cols-1" />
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
          <EmptyState
            icon={Calendar}
            title={`No ${filter === "all" ? "" : filter} sessions yet`}
            description={
              connections.length > 0
                ? "Propose a learning session with one of your connected peers to get started."
                : "Connect with a learning partner first to propose and schedule learning sessions."
            }
            action={
              connections.length > 0 ? (
                <Button onClick={() => setShowScheduleModal(true)}>
                  Propose Session
                </Button>
              ) : (
                <Link
                  to="/connections"
                  className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                >
                  View Connections
                </Link>
              )
            }
          />
        )}
      </div>

      {showScheduleModal && (
        <ScheduleSessionModal
          connections={connections}
          onClose={() => setShowScheduleModal(false)}
          onSuccess={(_sess, msg) => {
            const notice = msg || "Session proposed!";
            setFeedback(notice);
            showToast(notice, { type: "success" });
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
            const notice = msg || "Session rescheduled!";
            setFeedback(notice);
            showToast(notice, { type: "success" });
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
            const notice = msg || "Review submitted!";
            setFeedback(notice);
            showToast(notice, { type: "success" });
            setLoading(true);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}
    </AppLayout>
  );
}

export default Sessions;
