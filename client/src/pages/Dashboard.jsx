import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Inbox,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import MatchCard from "../components/MatchCard";
import NotificationItem from "../components/NotificationItem";
import SendRequestModal from "../components/SendRequestModal";
import SkeletonLoader from "../components/SkeletonLoader";
import SkillBadge from "../components/SkillBadge";

function Dashboard() {
  const { user } = useAuth();
  const { notifications, markAsRead } = useNotifications();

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
  const [connections, setConnections] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [requestNotice, setRequestNotice] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      API.get("/matches/recommendations", { params: { limit: 2 } }).catch(
        () => null
      ),
      API.get("/connections").catch(() => null),
      API.get("/requests", {
        params: { box: "incoming", status: "Pending" },
      }).catch(() => null),
      API.get("/sessions", { params: { filter: "upcoming" } }).catch(
        () => null
      ),
    ])
      .then(([matchRes, connRes, reqRes, sessRes]) => {
        if (!isMounted) return;
        setRecommendations(matchRes?.data?.recommendations || []);
        setMatchSummary(
          matchRes?.data?.summary || {
            totalMatches: 0,
            mutualCount: 0,
            mentorshipCount: 0,
          }
        );
        setConnections(connRes?.data?.connections || []);
        setIncomingRequests(reqRes?.data?.requests || []);
        setPendingRequestCount(reqRes?.data?.counts?.incomingPending || 0);
        setUpcomingSessions(sessRes?.data?.sessions || []);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [offered.length, wanted.length]);

  const statCards = [
    {
      label: "Available Matches",
      value: matchSummary.totalMatches,
      sub: `${matchSummary.mutualCount} mutual · ${matchSummary.mentorshipCount} mentorship`,
      icon: ArrowLeftRight,
      tone: "text-indigo-600 bg-indigo-50",
      to: "/matches",
    },
    {
      label: "Active Connections",
      value: connections.length,
      sub: "Accepted learning partners",
      icon: Users,
      tone: "text-teal-600 bg-teal-50",
      to: "/connections",
    },
    {
      label: "Pending Requests",
      value: pendingRequestCount,
      sub: "Awaiting your response",
      icon: Inbox,
      tone: "text-amber-600 bg-amber-50",
      to: "/requests",
    },
    {
      label: "Upcoming Sessions",
      value: upcomingSessions.length,
      sub: "Proposed & confirmed",
      icon: Calendar,
      tone: "text-violet-600 bg-violet-50",
      to: "/sessions",
    },
    {
      label: "Completed Sessions",
      value: user?.completedSessions ?? 0,
      sub: "Total sessions finished",
      icon: CheckCircle2,
      tone: "text-green-600 bg-green-50",
      to: "/sessions",
    },
  ];

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Personalized overview of your matches, connections, and sessions"
    >
      <div className="space-y-6">
        {/* Welcome Section */}
        <section className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-indigo-100 text-xs font-semibold uppercase tracking-wider">
                Learn by Teaching. Grow Together.
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Welcome back, {user?.name}
              </h2>
              <p className="text-sm text-indigo-100 max-w-xl">
                {user?.profileCompleted
                  ? `Profile ${completion.percentage}% complete — you have ${matchSummary.mutualCount} mutual skill ${
                      matchSummary.mutualCount === 1 ? "match" : "matches"
                    } ready to explore.`
                  : "Complete your skill profile so SkillSwap can match you with complementary peers."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition"
              >
                <Compass className="h-4 w-4" />
                Explore Peers
              </Link>
              <Link
                to="/matches"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <ArrowLeftRight className="h-4 w-4" />
                My Matches
              </Link>
              <Link
                to={user?.profileCompleted ? "/profile/edit" : "/onboarding"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <Sparkles className="h-4 w-4" />
                {user?.profileCompleted ? "Edit Skills" : "Complete Setup"}
              </Link>
            </div>
          </div>
        </section>

        {/* Profile Completion / Suggested Actions */}
        {!user?.profileCompleted && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-amber-900 mb-2">
                  Profile Completion: {completion.percentage}%
                </h3>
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
                Finish Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}

        {/* Overview Statistics */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map(({ label, value, sub, icon: Icon, tone, to }) => (
            <Link
              key={label}
              to={to}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm hover:border-indigo-200 hover:shadow transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  {label}
                </span>
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2.5 text-2xl sm:text-3xl font-bold text-slate-900">
                {value}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 truncate">{sub}</p>
            </Link>
          ))}
        </section>

        {/* Recommended Matches */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Recommended Matches
              </h3>
              <p className="text-xs text-slate-500">
                Top peers calculated dynamically from your skill profile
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
              className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-800 flex items-center justify-between"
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

          {loading ? (
            <SkeletonLoader count={2} columns="grid-cols-1 lg:grid-cols-2" />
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
                No compatible matches found yet.
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Add skills you offer and skills you want to learn so SkillSwap
                can recommend compatible peers.
              </p>
              <Link
                to="/profile/edit"
                className="inline-block mt-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Manage My Skills
              </Link>
            </div>
          )}
        </section>

        {/* Incoming Requests + Upcoming Sessions + Recent Connections */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Incoming Requests */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Inbox className="h-4 w-4 text-amber-600" />
                Incoming Requests
              </h3>
              <Link
                to="/requests"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                View all
              </Link>
            </div>

            {incomingRequests.length > 0 ? (
              <div className="space-y-3">
                {incomingRequests.slice(0, 3).map((req) => (
                  <Link
                    key={req.id}
                    to="/requests"
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 hover:border-indigo-200 transition"
                  >
                    <Avatar
                      name={req.sender?.name}
                      src={req.sender?.avatar}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {req.sender?.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        Offers {req.offeredSkill?.name} for{" "}
                        {req.requestedSkill?.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No pending incoming requests right now.
              </p>
            )}
          </div>

          {/* Upcoming Sessions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-violet-600" />
                Upcoming Sessions
              </h3>
              <Link
                to="/sessions"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Manage
              </Link>
            </div>

            {upcomingSessions.length > 0 ? (
              <div className="space-y-3">
                {upcomingSessions.slice(0, 3).map((sess) => (
                  <Link
                    key={sess.id}
                    to="/sessions"
                    className="block rounded-xl border border-slate-100 bg-slate-50 p-3 hover:border-indigo-200 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {sess.title}
                      </p>
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 shrink-0">
                        {sess.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {new Date(sess.scheduledAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {sess.skill}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No upcoming sessions scheduled yet.
              </p>
            )}
          </div>

          {/* Recently Connected Users */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-teal-600" />
                Recent Connections
              </h3>
              <Link
                to="/connections"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                View all
              </Link>
            </div>

            {connections.length > 0 ? (
              <div className="space-y-3">
                {connections.slice(0, 3).map((conn) => (
                  <div
                    key={conn.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <Link
                      to={`/users/${conn.peer?.id || conn.peer?._id}`}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      <Avatar
                        name={conn.peer?.name}
                        src={conn.peer?.avatar}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {conn.peer?.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {conn.exchangedSkills
                            ?.map((s) => s.skillName)
                            .join(" ↔ ")}
                        </p>
                      </div>
                    </Link>
                    <Link
                      to={
                        conn.conversationId
                          ? `/messages?conversationId=${conn.conversationId}`
                          : "/connections"
                      }
                      aria-label={`Message ${conn.peer?.name}`}
                      className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-100 shrink-0"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Connect with peers to chat and schedule sessions.
              </p>
            )}
          </div>
        </section>

        {/* Recent Activity + Learning Progress */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Bell className="h-4 w-4 text-indigo-600" />
                Recent Activity
              </h3>
              <Link
                to="/notifications"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                All notifications
              </Link>
            </div>
            {notifications.length > 0 ? (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 overflow-hidden">
                {notifications.slice(0, 4).map((item) => (
                  <NotificationItem
                    key={item.id}
                    notification={item}
                    compact
                    onMarkRead={markAsRead}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No recent activity yet. Explore peers or send a skill request to
                get started.
              </p>
            )}
          </div>

          {/* Learning Progress & Skills Snapshot */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Learning Progress &amp; Skills
              </h3>
              <Link
                to="/profile/edit"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Manage Skills
              </Link>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-indigo-600" />
                  Teaching ({offered.length})
                </p>
                {offered.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {offered.slice(0, 2).map((skill) => (
                      <SkillBadge
                        key={skill._id || skill.name}
                        skill={skill}
                        variant="offered"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Add skills you can teach others.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                  Learning ({wanted.length})
                </p>
                {wanted.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {wanted.slice(0, 2).map((skill) => (
                      <SkillBadge
                        key={skill._id || skill.name}
                        skill={skill}
                        variant="wanted"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Add skills you want to learn.
                  </p>
                )}
              </div>
            </div>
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
