import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  Calendar,
  GraduationCap,
  MapPin,
  Pencil,
  Star,
} from "lucide-react";
import API from "../services/api";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import ReviewList from "../components/ReviewList";
import SkillBadge from "../components/SkillBadge";
import { useAuth } from "../hooks/useAuth";

function Profile() {
  const { user } = useAuth();
  const completion = user?.profileCompletion || { percentage: 0, missingSteps: [] };
  const offered = user?.skillsOffered || [];
  const wanted = user?.skillsWanted || [];
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);

  useEffect(() => {
    let isMounted = true;
    API.get("/reviews/me")
      .then((res) => {
        if (!isMounted) return;
        setReviews(res.data?.received || []);
        setReviewStats(res.data?.stats || null);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AppLayout
      title="My Profile"
      subtitle="Manage your public presence, skills offered, and learning goals"
    >
      <div className="space-y-6">
        {/* Profile Header Card */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <Avatar name={user?.name} src={user?.avatar} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-2xl font-bold text-ink tracking-tight">
                    {user?.name}
                  </h2>
                  <Badge variant="cobalt" size="sm">
                    {user?.experienceLevel || "Beginner"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-sm text-ink-secondary">{user?.email}</p>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-secondary">
                  {(user?.education || user?.institution) && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-ink-muted" />
                      {[user?.education, user?.institution]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                  {user?.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-ink-muted" />
                      {user.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-ink-muted" />
                    {user?.availability || "Flexible"}
                  </span>
                </div>

                <p className="mt-4 text-sm text-ink-secondary leading-relaxed max-w-2xl">
                  {user?.bio ||
                    "No bio added yet. Tell peers about your skills and what you want to learn."}
                </p>

                {user?.learningPreferences?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {user.learningPreferences.map((pref) => (
                      <Badge key={pref} variant="neutral" size="sm">
                        {pref}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                to="/profile/edit"
                className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile &amp; Skills
              </Link>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="mt-6 pt-6 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="text-xs text-ink-secondary">Skills Offered</p>
              <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">
                {offered.length}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="text-xs text-ink-secondary">Skills Wanted</p>
              <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">
                {wanted.length}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="text-xs text-ink-secondary">Completed Sessions</p>
              <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">
                {user?.completedSessions ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="text-xs text-ink-secondary">Average Rating</p>
              <p className="mt-1 font-mono text-xl font-bold text-ink inline-flex items-center gap-1.5 tabular-nums">
                <Star className="h-4 w-4 text-amberwarm-500 fill-amberwarm-400" />
                {user?.reviewCount > 0
                  ? Number(user.averageRating).toFixed(1)
                  : "—"}
              </p>
            </div>
          </div>
        </section>

        {/* Profile Completion Card */}
        {!user?.profileCompleted && (
          <section className="rounded-2xl border border-amberwarm-200 dark:border-amberwarm-800/80 bg-amberwarm-50 dark:bg-amberwarm-950/35 p-5 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Profile Completion: {completion.percentage}%
                  </h3>
                </div>
                <div className="h-2 w-full rounded-full bg-amberwarm-200 dark:bg-amberwarm-900/60 overflow-hidden">
                  <div
                    className="h-full bg-amberwarm-600 dark:bg-amberwarm-400 rounded-full transition-all"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>
                {completion.missingSteps?.length > 0 && (
                  <p className="mt-2 text-xs text-ink-secondary">
                    Next steps: {completion.missingSteps.join(" · ")}
                  </p>
                )}
              </div>
              <Link
                to="/onboarding"
                className="rounded-xl bg-amberwarm-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amberwarm-800 shrink-0 text-center shadow-xs transition"
              >
                Complete Setup
              </Link>
            </div>
          </section>
        )}

        {/* Skills Offered */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
              <h3 className="font-display text-lg font-bold text-ink">
                Skills I Can Teach ({offered.length})
              </h3>
            </div>
            <Link
              to="/profile/edit"
              className="text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
            >
              Manage
            </Link>
          </div>

          {offered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {offered.map((skill) => (
                <SkillBadge
                  key={skill._id || skill.name}
                  skill={skill}
                  variant="offered"
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-secondary">
              You haven&apos;t added any skills to teach yet.
            </p>
          )}
        </section>

        {/* Skills Wanted */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-botanical-700 dark:text-botanical-300" />
              <h3 className="font-display text-lg font-bold text-ink">
                Skills I Want to Learn ({wanted.length})
              </h3>
            </div>
            <Link
              to="/profile/edit"
              className="text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
            >
              Manage
            </Link>
          </div>

          {wanted.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {wanted.map((skill) => (
                <SkillBadge
                  key={skill._id || skill.name}
                  skill={skill}
                  variant="wanted"
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-secondary">
              You haven&apos;t added any skills you want to learn yet.
            </p>
          )}
        </section>

        <ReviewList
          reviews={reviews}
          stats={reviewStats}
          emptyMessage="You haven't received any peer reviews yet. Complete learning sessions to collect feedback."
        />
      </div>
    </AppLayout>
  );
}

export default Profile;
