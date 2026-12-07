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
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import ErrorState from "../components/ErrorState";
import LoadingSpinner from "../components/LoadingSpinner";
import ReviewList from "../components/ReviewList";
import SendRequestModal from "../components/SendRequestModal";
import SkillBadge from "../components/SkillBadge";

function PublicProfile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-cobalt-700 dark:hover:text-cobalt-300 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Workspace
          </Link>

          {isOwnProfile ? (
            <Link
              to="/profile/edit"
              className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
            >
              Edit My Profile
            </Link>
          ) : (
            !loading &&
            profile &&
            (matchInfo?.connectionStatus === "connected" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-2 text-xs font-semibold text-semantic-success dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Connected
              </span>
            ) : matchInfo?.connectionStatus === "pending_sent" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amberwarm-50 dark:bg-amberwarm-950/60 border border-amberwarm-200 dark:border-amberwarm-800 px-4 py-2 text-xs font-semibold text-amberwarm-800 dark:text-amberwarm-300">
                <Clock className="h-4 w-4" />
                Request Sent
              </span>
            ) : matchInfo?.connectionStatus === "pending_received" ? (
              <Link
                to="/requests"
                className="rounded-xl bg-cobalt-50 dark:bg-cobalt-900/50 border border-cobalt-200 dark:border-cobalt-700 px-4 py-2 text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:bg-cobalt-100 dark:hover:bg-cobalt-900 transition"
              >
                Respond to Request
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowRequestModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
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
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-sm font-medium text-semantic-success dark:text-emerald-300"
          >
            {requestFeedback}
          </div>
        )}

        {loading && <LoadingSpinner label="Loading profile..." />}

        {!loading && error && (
          <div className="space-y-3">
            <ErrorState message={error} />
            <div className="text-center">
              <Link
                to="/dashboard"
                className="text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
              >
                Return to Workspace
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && profile && (
          <>
            <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <Avatar name={profile.name} src={profile.avatar} size="xl" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-2xl font-bold text-ink tracking-tight">
                      {profile.name}
                    </h2>
                    <Badge variant="cobalt" size="sm">
                      {profile.experienceLevel || "Beginner"}
                    </Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-secondary">
                    {(profile.education || profile.institution) && (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-4 w-4 text-ink-muted" />
                        {[profile.education, profile.institution]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                    {profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-ink-muted" />
                        {profile.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-ink-muted" />
                      {profile.availability || "Flexible"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
                      <Star className="h-4 w-4 text-amberwarm-500 fill-amberwarm-400" />
                      {profile.reviewCount > 0
                        ? `${Number(profile.averageRating).toFixed(1)} (${profile.reviewCount} reviews)`
                        : "No reviews yet"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-ink-secondary leading-relaxed max-w-2xl">
                    {profile.bio || "This user hasn't added a bio yet."}
                  </p>

                  {profile.learningPreferences?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profile.learningPreferences.map((pref) => (
                        <Badge key={pref} variant="neutral" size="sm">
                          {pref}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {matchInfo && matchInfo.matchType !== "none" && (
              <section className="rounded-2xl border border-cobalt-200 dark:border-cobalt-800 bg-cobalt-50/70 dark:bg-cobalt-950/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-display text-sm font-bold text-ink">
                    <ArrowLeftRight className="h-4 w-4 text-cobalt-700 dark:text-cobalt-300" />
                    <span className="font-mono tabular-nums">
                      {matchInfo.isMutual
                        ? `Mutual Compatibility: ${matchInfo.compatibilityScore}%`
                        : `Compatibility: ${matchInfo.compatibilityScore}%`}
                    </span>
                  </div>
                  <p className="text-sm text-ink-secondary">
                    {matchInfo.explanation}
                  </p>
                </div>
                <div className="font-mono text-xs text-ink shrink-0 space-y-0.5 tabular-nums">
                  <div>Learning match: {matchInfo.learningCompatibility}%</div>
                  <div>Teaching match: {matchInfo.teachingCompatibility}%</div>
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <Award className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
                <h3 className="font-display text-lg font-bold text-ink">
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
                <p className="text-sm text-ink-secondary">
                  No offered skills listed yet.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-botanical-700 dark:text-botanical-300" />
                <h3 className="font-display text-lg font-bold text-ink">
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
                <p className="text-sm text-ink-secondary">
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
            const msg =
              "Skill exchange request sent! Track it on the Requests page.";
            setRequestFeedback(msg);
            showToast(msg, { type: "success" });
          }}
        />
      )}
    </AppLayout>
  );
}

export default PublicProfile;
