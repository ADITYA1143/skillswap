import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import AppLayout from "../components/AppLayout";
import MatchCard from "../components/MatchCard";
import SendRequestModal from "../components/SendRequestModal";
import { EXPERIENCE_LEVELS, SKILL_CATEGORIES } from "../constants/skillCatalog";

function Matches() {
  const { user } = useAuth();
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
    setRequestNotice("Skill exchange request sent! Track it on the Requests page.");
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
        {/* Profile Readiness Notice */}
        {!user?.profileCompleted && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-amber-900">
              Complete your offered and wanted skills to unlock the most accurate
              mutual matches.
            </p>
            <Link
              to="/onboarding"
              className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 shrink-0 text-center"
            >
              Complete Profile
            </Link>
          </div>
        )}

        {requestNotice && (
          <div
            role="status"
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800 flex items-center justify-between gap-3"
          >
            <span>{requestNotice}</span>
            <button
              type="button"
              onClick={() => setRequestNotice("")}
              className="text-xs font-semibold text-indigo-700 hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filters Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search matches by name or skill (e.g., Python, React, Figma)..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-label="Match type"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="all">All Matches</option>
                <option value="mutual">Mutual Swaps Only</option>
                <option value="mentorship">Mentorship Opportunities</option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Skill category"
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
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                aria-label="Experience level"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="">All Levels</option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort matches"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                <option value="compatibility">Highest Match %</option>
                <option value="rating">Highest Rated</option>
                <option value="recent">Newest Members</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                Found <strong>{data.summary?.mutualCount ?? 0}</strong> mutual{" "}
                {(data.summary?.mutualCount ?? 0) === 1 ? "match" : "matches"} and{" "}
                <strong>{data.summary?.mentorshipCount ?? 0}</strong> mentorship{" "}
                {(data.summary?.mentorshipCount ?? 0) === 1
                  ? "opportunity"
                  : "opportunities"}
              </span>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </section>

        {/* States */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">
              Calculating skill compatibility...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && !data.profileReady && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
            <Sparkles className="h-8 w-8 text-indigo-600 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-900">
              Add your skills to discover matches
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Tell SkillSwap what you can teach and what you want to learn so our
              matching engine can calculate real compatibility scores.
            </p>
            <Link
              to="/profile/edit"
              className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Add Skills Now
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          data.profileReady &&
          data.mutualMatches.length === 0 &&
          data.mentorshipOpportunities.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <ArrowLeftRight className="h-8 w-8 text-slate-400 mx-auto" />
              <h2 className="text-lg font-semibold text-slate-900">
                No matching peers found yet
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {hasFilters
                  ? "Try clearing or broadening your search filters."
                  : "Adding more skills you offer and want to learn increases your chances of finding complementary peers."}
              </p>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear Filters
                </button>
              ) : (
                <Link
                  to="/profile/edit"
                  className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Update My Skills
                </Link>
              )}
            </div>
          )}

        {/* Mutual Matches Section */}
        {!loading && !error && data.mutualMatches.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Mutual Skill Exchanges ({data.mutualMatches.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
              <Sparkles className="h-5 w-5 text-teal-600" />
              <h2 className="text-lg font-bold text-slate-900">
                One-Directional Mentorship Opportunities (
                {data.mentorshipOpportunities.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
