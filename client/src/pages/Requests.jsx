import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Send } from "lucide-react";
import API from "../services/api";
import AppLayout from "../components/AppLayout";
import RequestCard from "../components/RequestCard";

const STATUS_FILTERS = ["", "Pending", "Accepted", "Rejected", "Cancelled"];

function Requests() {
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
      setFeedback(res.data?.message || "Request updated.");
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

        {/* Tabs & Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setBox("incoming");
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                box === "incoming"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Inbox className="h-4 w-4" />
              Incoming
              {counts.incomingPending > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    box === "incoming"
                      ? "bg-white/20 text-white"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {counts.incomingPending}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setBox("outgoing");
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                box === "outgoing"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Send className="h-4 w-4" />
              Outgoing
              {counts.outgoingPending > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    box === "outgoing"
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {counts.outgoingPending}
                </span>
              )}
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter by request status"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Loading requests...</p>
          </div>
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
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            {box === "incoming" ? (
              <Inbox className="h-8 w-8 text-slate-400 mx-auto" />
            ) : (
              <Send className="h-8 w-8 text-slate-400 mx-auto" />
            )}
            <h2 className="text-lg font-semibold text-slate-900">
              No {statusFilter ? statusFilter.toLowerCase() : ""} {box} requests
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {box === "incoming"
                ? "When peers invite you to exchange skills, their requests will appear here."
                : "Find compatible peers on My Matches or Explore and send your first skill exchange request."}
            </p>
            <div className="pt-1 flex justify-center gap-3">
              <Link
                to="/matches"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                View My Matches
              </Link>
              <Link
                to="/explore"
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Explore Peers
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Requests;
