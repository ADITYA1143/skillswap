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
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <Avatar name={user?.name} src={user?.avatar} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {user?.name}
                  </h2>
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                    {user?.experienceLevel || "Beginner"}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  {(user?.education || user?.institution) && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-slate-400" />
                      {[user?.education, user?.institution]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                  {user?.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {user.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    {user?.availability || "Flexible"}
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-700 leading-relaxed max-w-2xl">
                  {user?.bio ||
                    "No bio added yet. Tell peers about your skills and what you want to learn."}
                </p>

                {user?.learningPreferences?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {user.learningPreferences.map((pref) => (
                      <span
                        key={pref}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {pref}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                to="/profile/edit"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile &amp; Skills
              </Link>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Skills Offered</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {offered.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Skills Wanted</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {wanted.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Completed Sessions</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {user?.completedSessions ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Average Rating</p>
              <p className="mt-1 text-xl font-bold text-slate-900 inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 text-amber-500" />
                {user?.reviewCount > 0
                  ? Number(user.averageRating).toFixed(1)
                  : "—"}
              </p>
            </div>
          </div>
        </section>

        {/* Profile Completion Card */}
        {!user?.profileCompleted && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-amber-900">
                    Profile Completion: {completion.percentage}%
                  </h3>
                </div>
                <div className="h-2 w-full rounded-full bg-amber-200 overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full transition-all"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>
                {completion.missingSteps?.length > 0 && (
                  <p className="mt-2 text-xs text-amber-800">
                    Next steps: {completion.missingSteps.join(" · ")}
                  </p>
                )}
              </div>
              <Link
                to="/onboarding"
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 shrink-0 text-center transition"
              >
                Complete Setup
              </Link>
            </div>
          </section>
        )}

        {/* Skills Offered */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-slate-900">
                Skills I Can Teach ({offered.length})
              </h3>
            </div>
            <Link
              to="/profile/edit"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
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
            <p className="text-sm text-slate-500">
              You haven&apos;t added any skills to teach yet.
            </p>
          )}
        </section>

        {/* Skills Wanted */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-slate-900">
                Skills I Want to Learn ({wanted.length})
              </h3>
            </div>
            <Link
              to="/profile/edit"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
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
            <p className="text-sm text-slate-500">
              You haven&apos;t added any skills you want to learn yet.
            </p>
          )}
        </section>

        <ReviewList
          reviews={reviews}
          stats={reviewStats}
          emptyMessage="Complete a learning session to start receiving peer reviews."
        />
      </div>
    </AppLayout>
  );
}

export default Profile;
