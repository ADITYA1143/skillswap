import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  MessageSquare,
  User as UserIcon,
  UserMinus,
  Users,
} from "lucide-react";
import API from "../services/api";
import { useSocket } from "../hooks/useSocket";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import ConfirmationDialog from "../components/ConfirmationDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import SkeletonLoader from "../components/SkeletonLoader";

function Connections() {
  const { onlineUserIds } = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [endingTarget, setEndingTarget] = useState(null);
  const [endingBusy, setEndingBusy] = useState(false);
  const [scheduleConnection, setScheduleConnection] = useState(null);

  useEffect(() => {
    let isMounted = true;

    API.get("/connections")
      .then((res) => {
        if (!isMounted) return;
        setConnections(res.data?.connections || []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load your connections."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenChat = async (conn) => {
    setError("");
    try {
      const peerId = conn.peer?.id || conn.peer?._id;
      const res = await API.post("/conversations", { participantId: peerId });
      const convId = res.data?.conversation?.id;
      navigate(convId ? `/messages?conversationId=${convId}` : "/messages");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to open conversation right now."
      );
    }
  };

  const handleConfirmEnd = async () => {
    if (!endingTarget) return;
    setEndingBusy(true);
    setError("");
    try {
      await API.patch(`/connections/${endingTarget.id}/end`);
      setConnections((prev) => prev.filter((c) => c.id !== endingTarget.id));
      const msg = `Ended connection with ${endingTarget.peer?.name}.`;
      setFeedback(msg);
      showToast(msg, { type: "info" });
      setEndingTarget(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to end connection right now."
      );
    } finally {
      setEndingBusy(false);
    }
  };

  return (
    <AppLayout
      title="My Connections"
      subtitle="Accepted learning partners you can message and learn with"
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

        {error && <ErrorState message={error} />}

        {loading && (
          <SkeletonLoader count={2} columns="grid-cols-1 lg:grid-cols-2" />
        )}

        {!loading && connections.length === 0 && (
          <EmptyState
            icon={Users}
            title="No active learning connections yet"
            description="Send a skill exchange request or accept an incoming request to start messaging and scheduling sessions."
            action={
              <>
                <Link
                  to="/matches"
                  className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                >
                  Find Matches
                </Link>
                <Link
                  to="/requests"
                  className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted transition"
                >
                  Check Requests
                </Link>
              </>
            }
          />
        )}

        {!loading && connections.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-5 ${
              connections.length === 1 ? "" : "lg:grid-cols-2"
            }`}
          >
            {connections.map((conn) => {
              const peer = conn.peer;
              const peerId = peer?.id || peer?._id;
              const isOnline = onlineUserIds.has(peerId);
              const connectedDate = conn.connectedAt
                ? new Date(conn.connectedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "";

              return (
                <article
                  key={conn.id}
                  className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-shadow flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="relative">
                          <Avatar
                            name={peer?.name}
                            src={peer?.avatar}
                            size="lg"
                          />
                          <span
                            title={isOnline ? "Online" : "Offline"}
                            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-surface ${
                              isOnline
                                ? "bg-emerald-500"
                                : "bg-line-strong"
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-bold text-ink truncate">
                            {peer?.name}
                          </h3>
                          <p className="text-xs text-ink-secondary truncate">
                            {[peer?.education, peer?.institution]
                              .filter(Boolean)
                              .join(" · ") || peer?.experienceLevel}
                          </p>
                          {connectedDate && (
                            <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
                              Connected {connectedDate}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEndingTarget(conn)}
                        title="End connection"
                        aria-label={`End connection with ${peer?.name}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-semantic-error dark:hover:bg-red-950/60 dark:hover:text-red-300 transition"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </div>

                    {peer?.bio && (
                      <p className="text-sm text-ink-secondary line-clamp-2 leading-relaxed">
                        {peer.bio}
                      </p>
                    )}

                    {/* Exchanged Skills */}
                    <div className="rounded-xl bg-canvas border border-line p-3.5 space-y-2 text-xs">
                      <p className="font-mono font-semibold text-ink-muted uppercase tracking-wider">
                        Exchanged Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {conn.exchangedSkills?.map((entry, idx) => (
                          <span
                            key={`${entry.skillName}-${idx}`}
                            className={`rounded-full px-3 py-1 font-semibold border ${
                              entry.roleForMe === "teaching"
                                ? "bg-cobalt-50 border-cobalt-200 text-cobalt-800 dark:bg-cobalt-950/60 dark:border-cobalt-800 dark:text-cobalt-200"
                                : "bg-botanical-50 border-botanical-200 text-botanical-800 dark:bg-botanical-950/60 dark:border-botanical-800 dark:text-botanical-200"
                            }`}
                          >
                            {entry.roleForMe === "teaching"
                              ? `You teach: ${entry.skillName}`
                              : `You learn: ${entry.skillName}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-line flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenChat(conn)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </button>

                    <button
                      type="button"
                      onClick={() => setScheduleConnection(conn)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Schedule
                    </button>

                    <Link
                      to={`/users/${peerId}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition"
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                      Profile
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmationDialog
        open={Boolean(endingTarget)}
        title="End Learning Connection?"
        message={`Are you sure you want to end your connection with ${endingTarget?.peer?.name}? You will no longer be able to send new messages unless you reconnect.`}
        confirmLabel="End Connection"
        loading={endingBusy}
        onConfirm={handleConfirmEnd}
        onCancel={() => setEndingTarget(null)}
      />

      {scheduleConnection && (
        <ScheduleSessionModal
          connections={connections}
          initialConnection={scheduleConnection}
          onClose={() => setScheduleConnection(null)}
          onSuccess={(_sess, msg) => {
            const notice = msg || "Session proposed! View it on My Sessions.";
            setFeedback(notice);
            showToast(notice, { type: "success" });
          }}
        />
      )}
    </AppLayout>
  );
}

export default Connections;
