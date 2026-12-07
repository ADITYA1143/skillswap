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
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import MatchCard from "../components/MatchCard";
import NotificationItem from "../components/NotificationItem";
import SendRequestModal from "../components/SendRequestModal";
import SkeletonLoader from "../components/SkeletonLoader";
import SkillBadge from "../components/SkillBadge";

function Dashboard() {
  const { user } = useAuth();
  const { notifications, markAsRead } = useNotifications();
  const { showToast } = useToast();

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
      tone: "text-cobalt-700 bg-cobalt-50 border-cobalt-200 dark:text-cobalt-300 dark:bg-cobalt-950/60 dark:border-cobalt-800",
      borderAccent: "hover:border-cobalt-300 dark:hover:border-cobalt-600",
      to: "/matches",
    },
    {
      label: "Active Connections",
      value: connections.length,
      sub: "Accepted learning partners",
      icon: Users,
      tone: "text-botanical-700 bg-botanical-50 border-botanical-200 dark:text-botanical-300 dark:bg-botanical-950/60 dark:border-botanical-800",
      borderAccent: "hover:border-botanical-300 dark:hover:border-botanical-600",
      to: "/connections",
    },
    {
      label: "Pending Requests",
      value: pendingRequestCount,
      sub: "Awaiting your response",
      icon: Inbox,
      tone: "text-amberwarm-800 bg-amberwarm-50 border-amberwarm-200 dark:text-amberwarm-300 dark:bg-amberwarm-950/60 dark:border-amberwarm-800",
      borderAccent: "hover:border-amberwarm-300 dark:hover:border-amberwarm-600",
      to: "/requests",
    },
    {
      label: "Upcoming Sessions",
      value: upcomingSessions.length,
      sub: "Proposed & confirmed",
      icon: Calendar,
      tone: "text-cobalt-700 bg-cobalt-50 border-cobalt-200 dark:text-cobalt-300 dark:bg-cobalt-950/60 dark:border-cobalt-800",
      borderAccent: "hover:border-cobalt-300 dark:hover:border-cobalt-600",
      to: "/sessions",
    },
    {
      label: "Completed Sessions",
      value: user?.completedSessions ?? 0,
      sub: "Total sessions finished",
      icon: CheckCircle2,
      tone: "text-semantic-success bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800",
      borderAccent: "hover:border-emerald-300 dark:hover:border-emerald-600",
      to: "/sessions",
    },
  ];

  const matchGridClass =
    recommendations.length === 1
      ? "grid grid-cols-1 gap-5"
      : "grid grid-cols-1 xl:grid-cols-2 gap-5";

  return (
    <AppLayout
      title="Workspace"
      subtitle="Your personalized learning exchanges, sessions, and active collaborations"
    >
      <div className="space-y-6">
        {/* Signature Cobalt-Botanical Editorial Workspace Header */}
        <section className="relative overflow-hidden rounded-2xl border border-cobalt-800 bg-gradient-to-br from-cobalt-900 via-cobalt-800 to-botanical-800 p-6 sm:p-8 text-white shadow-card">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-grid-subtle opacity-15 pointer-events-none"
          />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-botanical-200" />
                  Learning Workspace
                </span>
                <span className="font-mono text-xs text-cobalt-100 tabular-nums">
                  Profile {completion.percentage}% complete
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome back, {user?.name}
              </h2>
              <p className="text-sm text-indigo-100 max-w-2xl leading-relaxed">
                {user?.profileCompleted
                  ? `You currently have ${matchSummary.mutualCount} mutual skill ${
                      matchSummary.mutualCount === 1 ? "match" : "matches"
                    } and ${upcomingSessions.length} upcoming ${
                      upcomingSessions.length === 1 ? "session" : "sessions"
                    }.`
                  : "Finish setting up your offered and wanted skills so SkillSwap can surface compatible learning partners."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to="/matches"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-cobalt-900 hover:bg-cobalt-50 shadow-xs transition"
              >
                <ArrowLeftRight className="h-4 w-4 text-cobalt-700" />
                View Matches
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition"
              >
                <Compass className="h-4 w-4 text-botanical-200" />
                Explore Peers
              </Link>
              <Link
                to={user?.profileCompleted ? "/profile/edit" : "/onboarding"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition"
              >
                <Sparkles className="h-4 w-4 text-amberwarm-300" />
                {user?.profileCompleted ? "Edit Skills" : "Complete Setup"}
              </Link>
            </div>
          </div>
        </section>

        {/* Profile Completion Guidance */}
        {!user?.profileCompleted && (
          <section className="rounded-2xl border border-amberwarm-200 dark:border-amberwarm-800/80 bg-amberwarm-50 dark:bg-amberwarm-950/35 p-5 sm:p-6 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Profile Setup Progress
                  </h3>
                  <span className="font-mono text-xs font-bold text-amberwarm-800 dark:text-amberwarm-300 tabular-nums">
                    {completion.percentage}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-amberwarm-200 dark:bg-amberwarm-900/60 overflow-hidden">
                  <div
                    className="h-full bg-amberwarm-600 dark:bg-amberwarm-400 rounded-full transition-all"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>
                {completion.missingSteps?.length > 0 && (
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-ink-secondary">
                    {completion.missingSteps.map((stepText) => (
                      <li key={stepText} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amberwarm-600 dark:bg-amberwarm-400 shrink-0" />
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link
                to="/onboarding"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amberwarm-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amberwarm-800 shrink-0 shadow-xs transition"
              >
                Finish Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}

        {/* Workspace Metrics Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map(
            ({ label, value, sub, icon: Icon, tone, borderAccent, to }) => (
              <Link
                key={label}
                to={to}
                className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${borderAccent} hover:shadow-card-hover transition-all`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-secondary">
                    {label}
                  </span>
                  <div
                    className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  {value}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted truncate">{sub}</p>
              </Link>
            )
          )}
        </section>

        {/* Main Asymmetric 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Recommended Matches */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink tracking-tight">
                    Recommended Skill Matches
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    Calculated dynamically from your offered and wanted skills
                  </p>
                </div>
                <Link
                  to="/matches"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  See all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {requestNotice && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2.5 text-sm font-medium text-semantic-success dark:text-emerald-300 flex items-center justify-between"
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
                <SkeletonLoader count={2} columns="grid-cols-1 xl:grid-cols-2" />
              ) : recommendations.length > 0 ? (
                <div className={matchGridClass}>
                  {recommendations.map((match) => (
                    <MatchCard
                      key={match.user.id || match.user._id}
                      match={match}
                      onSendRequest={(m) => setSelectedMatch(m)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ArrowLeftRight}
                  title="No compatible matches found yet"
                  description="Add skills you can teach and skills you want to learn so SkillSwap can match you with compatible peers."
                  action={
                    <Link
                      to="/profile/edit"
                      className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                    >
                      Manage My Skills
                    </Link>
                  }
                />
              )}
            </section>

            {/* Skill Inventory Snapshot */}
            <section className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    Your Skill Inventory
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    Snapshot of what you teach and what you are learning
                  </p>
                </div>
                <Link
                  to="/profile/edit"
                  className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  Manage Skills
                </Link>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-cobalt-700 dark:text-cobalt-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5" />
                    Teaching ({offered.length})
                  </p>
                  {offered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {offered.slice(0, 2).map((skill) => (
                        <SkillBadge
                          key={skill._id || skill.name}
                          skill={skill}
                          variant="offered"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-secondary">
                      Add skills you can teach others.
                    </p>
                  )}
                </div>

                <div>
                  <p className="font-mono text-[11px] font-semibold text-botanical-700 dark:text-botanical-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    Learning ({wanted.length})
                  </p>
                  {wanted.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {wanted.slice(0, 2).map((skill) => (
                        <SkillBadge
                          key={skill._id || skill.name}
                          skill={skill}
                          variant="wanted"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-secondary">
                      Add skills you want to learn.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right Rail (4 cols): Sessions, Requests, Connections, Activity */}
          <div className="lg:col-span-4 space-y-5">
            {/* Upcoming Sessions */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-cobalt-700 dark:text-cobalt-300" />
                  Upcoming Sessions
                </h3>
                <Link
                  to="/sessions"
                  className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  Manage
                </Link>
              </div>

              {upcomingSessions.length > 0 ? (
                <div className="space-y-2.5">
                  {upcomingSessions.slice(0, 3).map((sess) => (
                    <Link
                      key={sess.id}
                      to="/sessions"
                      className="block rounded-xl border border-line bg-canvas p-3 hover:border-cobalt-200 dark:hover:border-cobalt-700 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-ink truncate">
                          {sess.title}
                        </p>
                        <Badge variant="cobalt" size="sm">
                          {sess.status}
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-ink-secondary tabular-nums">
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
                <p className="text-xs text-ink-secondary">
                  No upcoming sessions scheduled yet.
                </p>
              )}
            </section>

            {/* Incoming Requests */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-2">
                  <Inbox className="h-4 w-4 text-amberwarm-700 dark:text-amberwarm-400" />
                  Incoming Requests
                </h3>
                <Link
                  to="/requests"
                  className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  View all
                </Link>
              </div>

              {incomingRequests.length > 0 ? (
                <div className="space-y-2.5">
                  {incomingRequests.slice(0, 3).map((req) => (
                    <Link
                      key={req.id}
                      to="/requests"
                      className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3 hover:border-cobalt-200 dark:hover:border-cobalt-700 transition"
                    >
                      <Avatar
                        name={req.sender?.name}
                        src={req.sender?.avatar}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-ink truncate">
                          {req.sender?.name}
                        </p>
                        <p className="text-[11px] text-ink-secondary truncate">
                          Offers {req.offeredSkill?.name} for{" "}
                          {req.requestedSkill?.name}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-secondary">
                  No pending incoming requests right now.
                </p>
              )}
            </section>

            {/* Recent Connections */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-2">
                  <Users className="h-4 w-4 text-botanical-700 dark:text-botanical-300" />
                  Recent Connections
                </h3>
                <Link
                  to="/connections"
                  className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  View all
                </Link>
              </div>

              {connections.length > 0 ? (
                <div className="space-y-2.5">
                  {connections.slice(0, 3).map((conn) => (
                    <div
                      key={conn.id}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-line bg-canvas p-3"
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
                          <p className="text-xs font-semibold text-ink truncate">
                            {conn.peer?.name}
                          </p>
                          <p className="text-[11px] text-ink-secondary truncate">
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
                        className="rounded-lg p-1.5 text-cobalt-700 dark:text-cobalt-300 hover:bg-cobalt-50 dark:hover:bg-cobalt-900/50 shrink-0 transition"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-secondary">
                  Connect with peers to chat and schedule sessions.
                </p>
              )}
            </section>

            {/* Recent Activity */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-2">
                  <Bell className="h-4 w-4 text-cobalt-700 dark:text-cobalt-300" />
                  Recent Activity
                </h3>
                <Link
                  to="/notifications"
                  className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                >
                  All
                </Link>
              </div>
              {notifications.length > 0 ? (
                <div className="divide-y divide-line rounded-xl border border-line overflow-hidden">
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
                <p className="text-xs text-ink-secondary">
                  No recent activity yet. Explore peers or send a skill request
                  to get started.
                </p>
              )}
            </section>
          </div>
        </div>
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
            showToast("Skill exchange request sent!", { type: "success" });
          }}
        />
      )}
    </AppLayout>
  );
}

export default Dashboard;
