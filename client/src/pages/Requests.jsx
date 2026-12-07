import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Send } from "lucide-react";
import API from "../services/api";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import RequestCard from "../components/RequestCard";
import SkeletonLoader from "../components/SkeletonLoader";
import Tabs from "../components/Tabs";

const STATUS_FILTERS = ["", "Pending", "Accepted", "Rejected", "Cancelled"];

function Requests() {
  const { showToast } = useToast();
  const [box, setBox] = useState("incoming");
  const [statusFilter, setStatusFilter] = useState("");
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({
    incomingPending: 0,
    outgoingPending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const params = { box };
    if (statusFilter) params.status = statusFilter;

    API.get("/requests", { params })
      .then((res) => {
        if (!isMounted) return;
        setRequests(res.data?.requests || []);
        setCounts(
          res.data?.counts || { incomingPending: 0, outgoingPending: 0 }
        );
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load skill exchange requests."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [box, statusFilter, refreshTick]);

  const handleAction = async (requestId, action) => {
    setBusyId(requestId);
    setError("");
    setFeedback("");
    try {
      const res = await API.patch(`/requests/${requestId}/${action}`);
      const msg = res.data?.message || "Request updated.";
      setFeedback(msg);
      showToast(msg, { type: "success" });
      setLoading(true);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${action} this request.`
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppLayout
      title="Skill Exchange Requests"
      subtitle="Manage incoming invitations and outgoing learning requests"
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

        {/* Tabs & Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <Tabs
            activeTab={box}
            onChange={(nextBox) => {
              setLoading(true);
              setBox(nextBox);
            }}
            tabs={[
              {
                id: "incoming",
                label: "Incoming",
                icon: Inbox,
                count: counts.incomingPending > 0 ? counts.incomingPending : undefined,
              },
              {
                id: "outgoing",
                label: "Outgoing",
                icon: Send,
                count: counts.outgoingPending > 0 ? counts.outgoingPending : undefined,
              },
            ]}
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter by request status"
            className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-cobalt-600 focus:outline-none"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st || "all"} value={st}>
                {st ? `Status: ${st}` : "All Statuses"}
              </option>
            ))}
          </select>
        </div>

        {/* Request List */}
        {loading ? (
          <SkeletonLoader count={3} columns="grid-cols-1" />
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((req) => (
              <RequestCard
                key={req.id}
                request={req}
                direction={box}
                busyId={busyId}
                onAccept={(id) => handleAction(id, "accept")}
                onReject={(id) => handleAction(id, "reject")}
                onCancel={(id) => handleAction(id, "cancel")}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={box === "incoming" ? Inbox : Send}
            title={`No ${statusFilter ? statusFilter.toLowerCase() : ""} ${box} requests`}
            description={
              box === "incoming"
                ? "When peers invite you to exchange skills, their requests will appear here."
                : "Find compatible peers on My Matches or Explore and send your first skill exchange request."
            }
            action={
              <>
                <Link
                  to="/matches"
                  className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                >
                  View My Matches
                </Link>
                <Link
                  to="/explore"
                  className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted transition"
                >
                  Explore Peers
                </Link>
              </>
            }
          />
        )}
      </div>
    </AppLayout>
  );
}

export default Requests;
