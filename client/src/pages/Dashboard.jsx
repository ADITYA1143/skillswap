import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import API from "../services/api";
import AppLayout from "../components/AppLayout";
import MatchCard from "../components/MatchCard";
import SendRequestModal from "../components/SendRequestModal";
import SkillBadge from "../components/SkillBadge";
import { useAuth } from "../hooks/useAuth";

function Dashboard() {
  const { user } = useAuth();
  const completion = user?.profileCompletion || {
    percentage: 0,
    profileCompleted: false,
    missingSteps: [],
  };
  const offered = user?.skillsOffered || [];
  const wanted = user?.skillsWanted || [];

  const [recommendations, setRecommendations] = useState([]);
  const [matchSummary, setMatchSummary] = useState({
    totalMatches: 0,
    mutualCount: 0,
    mentorshipCount: 0,
  });
  const [connectionCount, setConnectionCount] = useState(0);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [requestNotice, setRequestNotice] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      API.get("/matches/recommendations", { params: { limit: 2 } }),
      API.get("/connections").catch(() => null),
      API.get("/requests", { params: { box: "incoming", status: "Pending" } }).catch(
        () => null
      ),
      API.get("/sessions", { params: { filter: "upcoming" } }).catch(() => null),
    ])
      .then(([matchRes, connRes, reqRes, sessRes]) => {
        if (!isMounted) return;
        setRecommendations(matchRes.data?.recommendations || []);
        setMatchSummary(
          matchRes.data?.summary || {
            totalMatches: 0,
            mutualCount: 0,
            mentorshipCount: 0,
          }
        );
        setConnectionCount(connRes?.data?.count || 0);
        setPendingRequestCount(reqRes?.data?.counts?.incomingPending || 0);
        setUpcomingSessions(sessRes?.data?.sessions || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setRecommendations([]);
      })
      .finally(() => {
        if (isMounted) setMatchesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [offered.length, wanted.length]);

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of your SkillSwap profile and recommended matches"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-indigo-100 text-sm font-medium">
                Learn by Teaching. Grow Together.
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold">
                Welcome back, {user?.name}
              </h2>
              <p className="mt-2 text-sm text-indigo-100 max-w-xl">
                {user?.profileCompleted
                  ? "Your skill profile is complete. Explore compatible peers below."
                  : "Complete your skill profile so SkillSwap can match you with complementary peers."}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/matches"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition"
              >
                <ArrowLeftRight className="h-4 w-4" />
                Explore Matches
              </Link>
              <Link
                to={user?.profileCompleted ? "/profile/edit" : "/onboarding"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <Sparkles className="h-4 w-4" />
                {user?.profileCompleted ? "Update Skills" : "Complete Setup"}
              </Link>
            </div>
          </div>
        </section>

        {/* Onboarding Encouragement / Completion Status */}
        {!user?.profileCompleted ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-semibold text-amber-900">
                    Profile Completion ({completion.percentage}%)
                  </h3>
                </div>
                <div className="h-2.5 w-full rounded-full bg-amber-200 overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full transition-all"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>
                {completion.missingSteps?.length > 0 && (
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-amber-900">
                    {completion.missingSteps.map((stepText) => (
                      <li key={stepText} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                        {stepText}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link
                to="/onboarding"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 shrink-0 transition"
              >
                Start Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-green-200 bg-green-50/70 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm text-green-800 font-medium">
              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
              <span>
                Profile {completion.percentage}% complete —{" "}
                {matchSummary.mutualCount} mutual{" "}
                {matchSummary.mutualCount === 1 ? "match" : "matches"} available.
              </span>
            </div>
            <Link
              to="/matches"
              className="text-xs font-semibold text-green-800 hover:underline shrink-0"
            >
              View All Matches
            </Link>
          </section>
        )}

        {/* Real Database Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Available Matches
              </span>
              <ArrowLeftRight className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {matchSummary.totalMatches}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {matchSummary.mutualCount} mutual · {matchSummary.mentorshipCount}{" "}
              mentorship
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Skills Offered
              </span>
              <Award className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {offered.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Subjects you can teach peers
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Skills Wanted
              </span>
              <BookOpen className="h-5 w-5 text-teal-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {wanted.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Topics you want to learn
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Upcoming Sessions
              </span>
              <Calendar className="h-5 w-5 text-violet-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {upcomingSessions.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {user?.completedSessions ?? 0} completed · {connectionCount}{" "}
              connections · {pendingRequestCount} requests
            </p>
          </div>
        </section>

        {/* Upcoming Sessions Preview */}
        {upcomingSessions.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Upcoming Learning Sessions
              </h3>
              <Link
                to="/sessions"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Manage Sessions
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {upcomingSessions.slice(0, 2).map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {sess.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(sess.scheduledAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {sess.skill}
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 shrink-0">
                    {sess.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Matches */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Top Recommended Matches
              </h3>
              <p className="text-xs text-slate-500">
                Ranked dynamically from your offered and wanted skills
              </p>
            </div>
            <Link
              to="/matches"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              See all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {requestNotice && (
            <div
              role="status"
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800 flex items-center justify-between"
            >
              <span>{requestNotice}</span>
              <button
                type="button"
                onClick={() => setRequestNotice("")}
                className="text-xs font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {matchesLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Finding your best matches...
            </div>
          ) : recommendations.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {recommendations.map((match) => (
                <MatchCard
                  key={match.user.id || match.user._id}
                  match={match}
                  onSendRequest={(m) => setSelectedMatch(m)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                No skill matches found yet.
              </p>
              <p className="text-xs text-slate-500">
                Add both offered and wanted skills to see compatible peers here.
              </p>
              <Link
                to="/profile/edit"
                className="inline-block mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Manage My Skills
              </Link>
            </div>
          )}
        </section>

        {/* Skills Snapshot */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                Skills I Can Teach
              </h3>
              <Link
                to="/profile/edit"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Add / Edit
              </Link>
            </div>
            {offered.length > 0 ? (
              <div className="space-y-3">
                {offered.slice(0, 4).map((skill) => (
                  <SkillBadge
                    key={skill._id || skill.name}
                    skill={skill}
                    variant="offered"
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No offered skills yet. Add skills you can mentor others in.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                Skills I Want to Learn
              </h3>
              <Link
                to="/profile/edit"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Add / Edit
              </Link>
            </div>
            {wanted.length > 0 ? (
              <div className="space-y-3">
                {wanted.slice(0, 4).map((skill) => (
                  <SkillBadge
                    key={skill._id || skill.name}
                    skill={skill}
                    variant="wanted"
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No learning goals yet. Add skills you want to learn.
              </p>
            )}
          </div>
        </section>
      </div>

      {selectedMatch && (
        <SendRequestModal
          targetUser={selectedMatch.user}
          suggestedTeachMe={selectedMatch.skillsTheyCanTeachMe}
          suggestedICanTeach={selectedMatch.skillsICanTeachThem}
          onClose={() => setSelectedMatch(null)}
          onSuccess={(_req, targetUserId) => {
            setRecommendations((prev) =>
              prev.map((m) =>
                (m.user.id || m.user._id) === targetUserId
                  ? { ...m, connectionStatus: "pending_sent" }
                  : m
              )
            );
            setRequestNotice("Skill exchange request sent!");
          }}
        />
      )}
    </AppLayout>
  );
}

export default Dashboard;
