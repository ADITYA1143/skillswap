import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Compass } from "lucide-react";
import API from "../services/api";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FilterPanel from "../components/FilterPanel";
import SendRequestModal from "../components/SendRequestModal";
import SkeletonLoader from "../components/SkeletonLoader";
import UserCard from "../components/UserCard";
import { PROFICIENCY_LEVELS, SKILL_CATEGORIES } from "../constants/skillCatalog";

function Explore() {
  const { showToast } = useToast();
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
    const msg = "Skill exchange request sent! Track it on the Requests page.";
    setFeedback(msg);
    showToast(msg, { type: "success" });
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

        <FilterPanel
          search={search}
          onSearchChange={handleFilterChange(setSearch)}
          searchPlaceholder="Search by peer name or skill (e.g., React, Python, Guitar)..."
          filters={[
            {
              label: "Category",
              value: category,
              onChange: handleFilterChange(setCategory),
              options: [
                { value: "", label: "All Categories" },
                ...SKILL_CATEGORIES.map((c) => ({ value: c, label: c })),
              ],
            },
            {
              label: "Proficiency level",
              value: proficiency,
              onChange: handleFilterChange(setProficiency),
              options: [
                { value: "", label: "All Proficiency" },
                ...PROFICIENCY_LEVELS.map((l) => ({ value: l, label: l })),
              ],
            },
            {
              label: "Match filter",
              value: matchType,
              onChange: handleFilterChange(setMatchType),
              options: [
                { value: "all", label: "All Peers" },
                { value: "mutual", label: "Mutual Matches" },
                { value: "mentorship", label: "Mentorship Opportunities" },
              ],
            },
            {
              label: "Sort peers",
              value: sortBy,
              onChange: handleFilterChange(setSortBy),
              options: [
                { value: "compatibility", label: "Sort: Compatibility" },
                { value: "rating", label: "Sort: Highest Rated" },
                { value: "recent", label: "Sort: Newest" },
              ],
            },
          ]}
          summaryText={
            <span className="font-mono tabular-nums">
              Showing <strong className="text-ink">{users.length}</strong> of{" "}
              <strong className="text-ink">{pagination.total}</strong> peers
            </span>
          }
          hasActiveFilters={hasFilters}
          onReset={resetFilters}
        />

        {loading && (
          <SkeletonLoader count={6} columns="grid-cols-1 md:grid-cols-2 xl:grid-cols-3" />
        )}

        {!loading && error && (
          <ErrorState
            message={error}
            onRetry={() => {
              setLoading(true);
              setRetryKey((k) => k + 1);
            }}
          />
        )}

        {!loading && !error && users.length === 0 && (
          <EmptyState
            icon={Compass}
            title="No peers match your criteria"
            description={
              hasFilters
                ? "Try adjusting your search query, category, or proficiency filter."
                : "No other users have registered yet. Invite classmates or register a second test account to try swapping skills!"
            }
            action={
              hasFilters && (
                <Button onClick={resetFilters}>Reset Filters</Button>
              )
            }
          />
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
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrev}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="font-mono text-xs font-medium text-ink-secondary tabular-nums">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNext}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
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
