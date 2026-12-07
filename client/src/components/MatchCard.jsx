import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Send,
  Sparkles,
  Star,
  User as UserIcon,
} from "lucide-react";
import Avatar from "./Avatar";
import Badge from "./Badge";

const MATCH_STYLE = {
  mutual: {
    badgeVariant: "botanical",
    ringClass: "stroke-botanical-700 dark:stroke-botanical-400",
    label: "Mutual Swap",
  },
  mentorship_for_me: {
    badgeVariant: "cobalt",
    ringClass: "stroke-cobalt-700 dark:stroke-cobalt-400",
    label: "Can Mentor You",
  },
  i_can_mentor: {
    badgeVariant: "amber",
    ringClass: "stroke-amberwarm-700 dark:stroke-amberwarm-400",
    label: "Needs Your Skill",
  },
};

function CompatibilityRing({ score = 0, ringClass = "stroke-botanical-700" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center shrink-0">
      <svg
        viewBox="0 0 60 60"
        className="h-14 w-14"
        role="img"
        aria-label={`${safeScore}% compatibility score`}
      >
        <circle
          cx="30"
          cy="30"
          r={radius}
          className="fill-surface stroke-surface-muted"
          strokeWidth="5"
        />
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          className={ringClass}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 30 30)"
        />
        <text
          x="30"
          y="34"
          textAnchor="middle"
          className="fill-ink font-mono text-[13px] font-bold"
        >
          {safeScore}%
        </text>
      </svg>
    </div>
  );
}

function MatchCard({ match, onSendRequest }) {
  const {
    user,
    matchType,
    isMutual,
    compatibilityScore,
    learningCompatibility = 0,
    teachingCompatibility = 0,
    skillsTheyCanTeachMe = [],
    skillsICanTeachThem = [],
    explanation,
    connectionStatus = "none",
  } = match;

  const style = MATCH_STYLE[matchType] || MATCH_STYLE.mutual;

  const renderAction = () => {
    if (connectionStatus === "connected") {
      return (
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 text-sm font-semibold text-semantic-success dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Connected
        </span>
      );
    }

    if (connectionStatus === "pending_sent") {
      return (
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amberwarm-50 dark:bg-amberwarm-950/60 border border-amberwarm-200 dark:border-amberwarm-800 px-3.5 py-2 text-sm font-semibold text-amberwarm-800 dark:text-amberwarm-300">
          <Clock className="h-4 w-4" />
          Request Sent
        </span>
      );
    }

    if (connectionStatus === "pending_received") {
      return (
        <Link
          to="/requests"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-50 dark:bg-cobalt-900/50 border border-cobalt-200 dark:border-cobalt-700 px-3.5 py-2 text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:bg-cobalt-100 dark:hover:bg-cobalt-900 transition"
        >
          Respond to Request
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onSendRequest?.(match)}
        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-3.5 py-2 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition shadow-xs"
      >
        <Send className="h-4 w-4" />
        Send Request
      </button>
    );
  };

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-shadow flex flex-col justify-between gap-5">
      <div className="space-y-4">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <Avatar name={user?.name} src={user?.avatar} size="lg" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold text-ink truncate">
                  {user?.name}
                </h3>
                <Badge variant={style.badgeVariant} size="sm">
                  {isMutual ? (
                    <ArrowLeftRight className="h-3 w-3" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  {style.label}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                <span className="font-semibold text-ink">
                  {user?.experienceLevel || "Beginner"}
                </span>
                {(user?.education || user?.institution) && (
                  <span className="inline-flex items-center gap-1 truncate max-w-[220px]">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                    {[user.education, user.institution].filter(Boolean).join(" · ")}
                  </span>
                )}
                {user?.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-amberwarm-700 dark:text-amberwarm-400 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amberwarm-500 text-amberwarm-500 dark:fill-amberwarm-400 dark:text-amberwarm-400" />
                    {Number(user.averageRating).toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <CompatibilityRing
            score={compatibilityScore}
            ringClass={style.ringClass}
          />
        </div>

        {/* Bio */}
        {user?.bio && (
          <p className="text-sm text-ink-secondary line-clamp-2 leading-relaxed">
            {user.bio}
          </p>
        )}

        {/* Directional Exchange Visualization */}
        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* They Teach You */}
            <div className="rounded-lg border border-botanical-200/80 dark:border-botanical-800/80 bg-surface p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-300">
                  <ArrowDownLeft className="h-3 w-3" />
                  They Teach You
                </span>
                <span className="font-mono text-[11px] font-bold text-ink tabular-nums">
                  {learningCompatibility}%
                </span>
              </div>
              <div className="h-1 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className="h-full bg-botanical-700 dark:bg-botanical-400 rounded-full"
                  style={{ width: `${learningCompatibility}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {skillsTheyCanTeachMe.length > 0 ? (
                  skillsTheyCanTeachMe.map((skill) => (
                    <span
                      key={skill.normalizedName || skill.name}
                      className="rounded-md bg-botanical-50 dark:bg-botanical-950/60 border border-botanical-200 dark:border-botanical-800 px-2 py-0.5 text-xs font-medium text-botanical-800 dark:text-botanical-200"
                    >
                      {skill.name}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-ink-muted">No direct overlap</span>
                )}
              </div>
            </div>

            {/* You Teach Them */}
            <div className="rounded-lg border border-cobalt-200/80 dark:border-cobalt-800/80 bg-surface p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-300">
                  <ArrowUpRight className="h-3 w-3" />
                  You Teach Them
                </span>
                <span className="font-mono text-[11px] font-bold text-ink tabular-nums">
                  {teachingCompatibility}%
                </span>
              </div>
              <div className="h-1 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className="h-full bg-cobalt-700 dark:bg-cobalt-400 rounded-full"
                  style={{ width: `${teachingCompatibility}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {skillsICanTeachThem.length > 0 ? (
                  skillsICanTeachThem.map((skill) => (
                    <span
                      key={skill.normalizedName || skill.name}
                      className="rounded-md bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200 dark:border-cobalt-800 px-2 py-0.5 text-xs font-medium text-cobalt-800 dark:text-cobalt-200"
                    >
                      {skill.name}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-ink-muted">No direct overlap</span>
                )}
              </div>
            </div>
          </div>

          {explanation && (
            <p className="text-xs text-ink-secondary leading-relaxed">
              {explanation}
            </p>
          )}
        </div>

        {/* Offered / Wanted Summary */}
        <div className="pt-1 space-y-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-ink-muted mr-1">Offers:</span>
            {user?.skillsOffered?.slice(0, 5).map((s) => (
              <span
                key={s._id || s.name}
                className="rounded-md bg-surface-muted border border-line px-2 py-0.5 text-ink-secondary"
              >
                {s.name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-ink-muted mr-1">Wants:</span>
            {user?.skillsWanted?.slice(0, 5).map((s) => (
              <span
                key={s._id || s.name}
                className="rounded-md bg-surface-muted border border-line px-2 py-0.5 text-ink-secondary"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-3.5 border-t border-line flex flex-wrap items-center gap-2.5">
        <Link
          to={`/users/${user?.id || user?._id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-surface-muted hover:border-line-strong transition"
        >
          <UserIcon className="h-4 w-4" />
          View Profile
        </Link>

        {renderAction()}
      </div>
    </article>
  );
}

export default MatchCard;
