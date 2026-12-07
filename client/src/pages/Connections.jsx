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
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import ConfirmationDialog from "../components/ConfirmationDialog";
import ScheduleSessionModal from "../components/ScheduleSessionModal";

function Connections() {
  const { onlineUserIds } = useSocket();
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
      setFeedback(`Ended connection with ${endingTarget.peer?.name}.`);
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

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Loading connections...</p>
          </div>
        )}

        {!loading && connections.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <Users className="h-8 w-8 text-slate-400 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-900">
              No active learning connections yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Send a skill exchange request or accept an incoming request to
              start messaging and scheduling sessions.
            </p>
            <div className="pt-1 flex justify-center gap-3">
              <Link
                to="/matches"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Find Matches
              </Link>
              <Link
                to="/requests"
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Check Requests
              </Link>
            </div>
          </div>
        )}

        {!loading && connections.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4"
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
                            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${
                              isOnline ? "bg-green-500" : "bg-slate-300"
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold text-slate-900 truncate">
                            {peer?.name}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">
                            {[peer?.education, peer?.institution]
                              .filter(Boolean)
                              .join(" · ") || peer?.experienceLevel}
                          </p>
                          {connectedDate && (
                            <p className="mt-1 text-xs text-slate-400">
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
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </div>

                    {peer?.bio && (
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {peer.bio}
                      </p>
                    )}

                    {/* Exchanged Skills */}
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2 text-xs">
                      <p className="font-semibold text-slate-500 uppercase tracking-wide">
                        Exchanged Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {conn.exchangedSkills?.map((entry, idx) => (
                          <span
                            key={`${entry.skillName}-${idx}`}
                            className={`rounded-full px-3 py-1 font-medium ${
                              entry.roleForMe === "teaching"
                                ? "bg-indigo-100 text-indigo-800"
                                : "bg-teal-100 text-teal-800"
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
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenChat(conn)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </button>

                    <button
                      type="button"
                      onClick={() => setScheduleConnection(conn)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Schedule
                    </button>

                    <Link
                      to={`/users/${peerId}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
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
          onSuccess={(_sess, msg) =>
            setFeedback(msg || "Session proposed! View it on My Sessions.")
          }
        />
      )}
    </AppLayout>
  );
}

export default Connections;
