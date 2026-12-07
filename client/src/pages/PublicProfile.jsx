import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Send,
  Star,
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import ReviewList from "../components/ReviewList";
import SendRequestModal from "../components/SendRequestModal";
import SkillBadge from "../components/SkillBadge";

function PublicProfile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [matchInfo, setMatchInfo] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestFeedback, setRequestFeedback] = useState("");

  const isOwnProfile = Boolean(
    currentUser && (currentUser.id === id || currentUser._id === id)
  );

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      API.get(`/users/${id}`),
      API.get(`/reviews/user/${id}`).catch(() => null),
      isOwnProfile
        ? Promise.resolve(null)
        : API.get(`/matches/${id}`).catch(() => null),
    ])
      .then(([profileRes, reviewsRes, matchRes]) => {
        if (!isMounted) return;
        setProfile(profileRes.data?.user || null);
        setReviews(reviewsRes?.data?.reviews || []);
        setReviewStats(reviewsRes?.data?.stats || null);
        setMatchInfo(matchRes?.data?.match || null);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load this user profile."
        );
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, isOwnProfile]);

  return (
    <AppLayout
      title={profile?.name || "Peer Profile"}
      subtitle="View peer background, skills offered, and learning goals"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          {isOwnProfile ? (
            <Link
              to="/profile/edit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Edit My Profile
            </Link>
          ) : (
            !loading &&
            profile &&
            (matchInfo?.connectionStatus === "connected" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-green-50 border border-green-200 px-4 py-2 text-xs font-semibold text-green-700">
                <CheckCircle2 className="h-4 w-4" />
                Connected
              </span>
            ) : matchInfo?.connectionStatus === "pending_sent" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs font-semibold text-amber-800">
                <Clock className="h-4 w-4" />
                Request Sent
              </span>
            ) : matchInfo?.connectionStatus === "pending_received" ? (
              <Link
                to="/requests"
                className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Respond to Request
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowRequestModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                <Send className="h-4 w-4" />
                Send Exchange Request
              </button>
            ))
          )}
        </div>

        {requestFeedback && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {requestFeedback}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">Loading profile...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <Link
              to="/dashboard"
              className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Return to Dashboard
            </Link>
          </div>
        )}

        {!loading && !error && profile && (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <Avatar name={profile.name} src={profile.avatar} size="xl" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl font-bold text-slate-900">
                      {profile.name}
                    </h2>
                    <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                      {profile.experienceLevel || "Beginner"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    {(profile.education || profile.institution) && (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-4 w-4 text-slate-400" />
                        {[profile.education, profile.institution]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                    {profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {profile.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {profile.availability || "Flexible"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500" />
                      {profile.reviewCount > 0
                        ? `${Number(profile.averageRating).toFixed(1)} (${profile.reviewCount} reviews)`
                        : "No reviews yet"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-slate-700 leading-relaxed max-w-2xl">
                    {profile.bio || "This user hasn't added a bio yet."}
                  </p>

                  {profile.learningPreferences?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profile.learningPreferences.map((pref) => (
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
            </section>

            {matchInfo && matchInfo.matchType !== "none" && (
              <section className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
                    <ArrowLeftRight className="h-4 w-4 text-indigo-600" />
                    <span>
                      {matchInfo.isMutual
                        ? `Mutual Compatibility: ${matchInfo.compatibilityScore}%`
                        : `Compatibility: ${matchInfo.compatibilityScore}%`}
                    </span>
                  </div>
                  <p className="text-sm text-indigo-800">
                    {matchInfo.explanation}
                  </p>
                </div>
                <div className="text-xs text-indigo-900 shrink-0 space-y-0.5">
                  <div>Learning match: {matchInfo.learningCompatibility}%</div>
                  <div>Teaching match: {matchInfo.teachingCompatibility}%</div>
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Award className="h-5 w-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-slate-900">
                  Skills Offered ({profile.skillsOffered?.length || 0})
                </h3>
              </div>
              {profile.skillsOffered?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profile.skillsOffered.map((skill) => (
                    <SkillBadge
                      key={skill._id || skill.name}
                      skill={skill}
                      variant="offered"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No offered skills listed yet.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-teal-600" />
                <h3 className="text-lg font-semibold text-slate-900">
                  Skills Wanted ({profile.skillsWanted?.length || 0})
                </h3>
              </div>
              {profile.skillsWanted?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profile.skillsWanted.map((skill) => (
                    <SkillBadge
                      key={skill._id || skill.name}
                      skill={skill}
                      variant="wanted"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No wanted skills listed yet.
                </p>
              )}
            </section>

            <ReviewList
              reviews={reviews}
              stats={reviewStats}
              emptyMessage="This peer hasn't received any session reviews yet."
            />
          </>
        )}
      </div>

      {showRequestModal && profile && (
        <SendRequestModal
          targetUser={profile}
          suggestedTeachMe={matchInfo?.skillsTheyCanTeachMe || []}
          suggestedICanTeach={matchInfo?.skillsICanTeachThem || []}
          onClose={() => setShowRequestModal(false)}
          onSuccess={() => {
            setMatchInfo((prev) =>
              prev ? { ...prev, connectionStatus: "pending_sent" } : prev
            );
            setRequestFeedback(
              "Skill exchange request sent! Track it on the Requests page."
            );
          }}
        />
      )}
    </AppLayout>
  );
}

export default PublicProfile;
