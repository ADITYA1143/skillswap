import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, SlidersHorizontal, Sparkles } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FilterPanel from "../components/FilterPanel";
import MatchCard from "../components/MatchCard";
import SendRequestModal from "../components/SendRequestModal";
import SkeletonLoader from "../components/SkeletonLoader";
import { EXPERIENCE_LEVELS, SKILL_CATEGORIES } from "../constants/skillCatalog";

function Matches() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [sortBy, setSortBy] = useState("compatibility");

  const [data, setData] = useState({
    profileReady: true,
    summary: { totalMatches: 0, mutualCount: 0, mentorshipCount: 0 },
    mutualMatches: [],
    mentorshipOpportunities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [requestNotice, setRequestNotice] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const params = { sortBy, type };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (category) params.category = category;
    if (experienceLevel) params.experienceLevel = experienceLevel;

    API.get("/matches", { params })
      .then((res) => {
        if (!isMounted) return;
        setData(res.data);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load matches right now."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, type, category, experienceLevel, sortBy, retryKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryKey((k) => k + 1);
  };

  const handleRequestSent = (_req, targetUserId) => {
    const updateStatus = (list) =>
      list.map((m) =>
        (m.user.id || m.user._id) === targetUserId
          ? { ...m, connectionStatus: "pending_sent" }
          : m
      );
    setData((prev) => ({
      ...prev,
      mutualMatches: updateStatus(prev.mutualMatches || []),
      mentorshipOpportunities: updateStatus(prev.mentorshipOpportunities || []),
    }));
    const msg = "Skill exchange request sent! Track it on the Requests page.";
    setRequestNotice(msg);
    showToast(msg, { type: "success" });
  };

  const resetFilters = () => {
    setSearch("");
    setType("all");
    setCategory("");
    setExperienceLevel("");
    setSortBy("compatibility");
  };

  const hasFilters = Boolean(
    search.trim() || category || experienceLevel || type !== "all"
  );

  return (
    <AppLayout
      title="My Matches"
      subtitle="Compatible peers ranked by bidirectional skill exchange score"
    >
      <div className="space-y-6">
        {!user?.profileCompleted && (
          <div className="rounded-2xl border border-amberwarm-200 dark:border-amberwarm-800/80 bg-amberwarm-50 dark:bg-amberwarm-950/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-amberwarm-900 dark:text-amberwarm-200">
              Complete your offered and wanted skills to unlock the most accurate
              mutual matches.
            </p>
            <Link
              to="/onboarding"
              className="rounded-xl bg-amberwarm-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amberwarm-800 shrink-0 text-center shadow-xs transition"
            >
              Complete Profile
            </Link>
          </div>
        )}

        {requestNotice && (
          <div
            role="status"
            className="rounded-xl border border-cobalt-200 dark:border-cobalt-800 bg-cobalt-50 dark:bg-cobalt-950/60 px-4 py-3 text-sm font-medium text-cobalt-800 dark:text-cobalt-200 flex items-center justify-between gap-3"
          >
            <span>{requestNotice}</span>
            <button
              type="button"
              onClick={() => setRequestNotice("")}
              className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <FilterPanel
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search matches by name or skill (e.g., Python, React, Figma)..."
          filters={[
            {
              label: "Match type",
              value: type,
              onChange: setType,
              options: [
                { value: "all", label: "All Matches" },
                { value: "mutual", label: "Mutual Swaps Only" },
                { value: "mentorship", label: "Mentorship Opportunities" },
              ],
            },
            {
              label: "Skill category",
              value: category,
              onChange: setCategory,
              options: [
                { value: "", label: "All Categories" },
                ...SKILL_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
              ],
            },
            {
              label: "Experience level",
              value: experienceLevel,
              onChange: setExperienceLevel,
              options: [
                { value: "", label: "All Levels" },
                ...EXPERIENCE_LEVELS.map((lvl) => ({ value: lvl, label: lvl })),
              ],
            },
            {
              label: "Sort matches",
              value: sortBy,
              onChange: setSortBy,
              options: [
                { value: "compatibility", label: "Highest Match %" },
                { value: "rating", label: "Highest Rated" },
                { value: "recent", label: "Newest Members" },
              ],
            },
          ]}
          summaryText={
            <div className="inline-flex items-center gap-2 font-mono tabular-nums">
              <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted" />
              <span>
                Found{" "}
                <strong className="text-ink">
                  {data.summary?.mutualCount ?? 0}
                </strong>{" "}
                mutual{" "}
                {(data.summary?.mutualCount ?? 0) === 1 ? "match" : "matches"}{" "}
                and{" "}
                <strong className="text-ink">
                  {data.summary?.mentorshipCount ?? 0}
                </strong>{" "}
                mentorship{" "}
                {(data.summary?.mentorshipCount ?? 0) === 1
                  ? "opportunity"
                  : "opportunities"}
              </span>
            </div>
          }
          hasActiveFilters={hasFilters}
          onReset={resetFilters}
        />

        {loading && (
          <SkeletonLoader count={4} columns="grid-cols-1 lg:grid-cols-2" />
        )}

        {!loading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!loading && !error && !data.profileReady && (
          <EmptyState
            icon={Sparkles}
            title="Add your skills to discover matches"
            description="Tell SkillSwap what you can teach and what you want to learn so our matching engine can calculate real compatibility scores."
            action={
              <Link
                to="/profile/edit"
                className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
              >
                Add Skills Now
              </Link>
            }
          />
        )}

        {!loading &&
          !error &&
          data.profileReady &&
          data.mutualMatches.length === 0 &&
          data.mentorshipOpportunities.length === 0 && (
            <EmptyState
              icon={ArrowLeftRight}
              title="No matching peers found yet"
              description={
                hasFilters
                  ? "Try clearing or broadening your search filters."
                  : "Adding more skills you offer and want to learn increases your chances of finding complementary peers."
              }
              action={
                hasFilters ? (
                  <Button onClick={resetFilters}>Clear Filters</Button>
                ) : (
                  <Link
                    to="/profile/edit"
                    className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                  >
                    Update My Skills
                  </Link>
                )
              }
            />
          )}

        {/* Mutual Matches Section */}
        {!loading && !error && data.mutualMatches.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5 text-botanical-700 dark:text-botanical-300" />
              <h2 className="font-display text-lg font-bold text-ink">
                Mutual Skill Exchanges ({data.mutualMatches.length})
              </h2>
            </div>
            <div
              className={`grid grid-cols-1 gap-5 ${
                data.mutualMatches.length === 1 ? "" : "lg:grid-cols-2"
              }`}
            >
              {data.mutualMatches.map((match) => (
                <MatchCard
                  key={match.user.id || match.user._id}
                  match={match}
                  onSendRequest={(m) => setSelectedMatch(m)}
                />
              ))}
            </div>
          </section>
        )}

        {/* One-Directional Mentorship Section */}
        {!loading && !error && data.mentorshipOpportunities.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
              <h2 className="font-display text-lg font-bold text-ink">
                One-Directional Mentorship Opportunities (
                {data.mentorshipOpportunities.length})
              </h2>
            </div>
            <div
              className={`grid grid-cols-1 gap-5 ${
                data.mentorshipOpportunities.length === 1 ? "" : "lg:grid-cols-2"
              }`}
            >
              {data.mentorshipOpportunities.map((match) => (
                <MatchCard
                  key={match.user.id || match.user._id}
                  match={match}
                  onSendRequest={(m) => setSelectedMatch(m)}
                />
              ))}
            </div>
          </section>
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

export default Matches;
