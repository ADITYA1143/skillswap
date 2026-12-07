import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, Search } from "lucide-react";
import API from "../services/api";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import AppLayout from "../components/AppLayout";
import UserCard from "../components/UserCard";
import SendRequestModal from "../components/SendRequestModal";
import { PROFICIENCY_LEVELS, SKILL_CATEGORIES } from "../constants/skillCatalog";

function Explore() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [category, setCategory] = useState("");
  const [proficiency, setProficiency] = useState("");
  const [matchType, setMatchType] = useState("all");
  const [sortBy, setSortBy] = useState("compatibility");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let isMounted = true;
    const params = { page, limit: 9, sortBy, matchType };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (category) params.category = category;
    if (proficiency) params.proficiency = proficiency;

    API.get("/users/explore", { params })
      .then((res) => {
        if (!isMounted) return;
        setUsers(res.data?.users || []);
        setPagination(
          res.data?.pagination || {
            page: 1,
            total: 0,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          }
        );
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load users right now."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, category, proficiency, matchType, sortBy, page, retryKey]);

  const handleFilterChange = (setter) => (value) => {
    setLoading(true);
    setPage(1);
    setter(value);
  };

  const resetFilters = () => {
    setLoading(true);
    setSearch("");
    setCategory("");
    setProficiency("");
    setMatchType("all");
    setSortBy("compatibility");
    setPage(1);
  };

  const handleRequestSent = (_req, targetUserId) => {
    setUsers((prev) =>
      prev.map((item) =>
        (item.user.id || item.user._id) === targetUserId
          ? { ...item, connectionStatus: "pending_sent" }
          : item
      )
    );
    setFeedback("Skill exchange request sent! Track it on the Requests page.");
  };

  const hasFilters = Boolean(
    search.trim() || category || proficiency || matchType !== "all"
  );

  return (
    <AppLayout
      title="Explore Skills & Peers"
      subtitle="Discover learners and mentors across technical and creative domains"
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

        {/* Search & Filter Controls */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
                placeholder="Search by peer name or skill (e.g., React, Python, Guitar)..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={category}
                onChange={(e) =>
                  handleFilterChange(setCategory)(e.target.value)
                }
                aria-label="Category"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="">All Categories</option>
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={proficiency}
                onChange={(e) =>
                  handleFilterChange(setProficiency)(e.target.value)
                }
                aria-label="Proficiency level"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="">All Proficiency</option>
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <select
                value={matchType}
                onChange={(e) =>
                  handleFilterChange(setMatchType)(e.target.value)
                }
                aria-label="Match filter"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="all">All Peers</option>
                <option value="mutual">Mutual Matches</option>
                <option value="mentorship">Mentorship Opportunities</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => handleFilterChange(setSortBy)(e.target.value)}
                aria-label="Sort peers"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="compatibility">Sort: Compatibility</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="recent">Sort: Newest</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong>{users.length}</strong> of{" "}
              <strong>{pagination.total}</strong> peers
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* States */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Discovering peers...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setRetryKey((k) => k + 1);
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <Compass className="h-8 w-8 text-slate-400 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-900">
              No peers match your criteria
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {hasFilters
                ? "Try adjusting your search query, category, or proficiency filter."
                : "No other users have registered yet. Invite classmates or register a second test account to try swapping skills!"}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {users.map((item) => (
                <UserCard
                  key={item.user.id || item.user._id}
                  item={item}
                  onSendRequest={(picked) => setSelectedMatch(picked)}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={!pagination.hasPrev}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="text-xs font-medium text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNext}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedMatch && (
        <SendRequestModal
          targetUser={selectedMatch.user}
          suggestedTeachMe={selectedMatch.skillsTheyCanTeachMe}
          suggestedICanTeach={selectedMatch.skillsICanTeachThem}
          onClose={() => setSelectedMatch(null)}
          onSuccess={handleRequestSent}
        />
      )}
    </AppLayout>
  );
}

export default Explore;
