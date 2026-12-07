import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Send,
  Star,
  User as UserIcon,
} from "lucide-react";
import Avatar from "./Avatar";
import Badge from "./Badge";

function UserCard({ item, onSendRequest }) {
  const {
    user,
    isMutual,
    compatibilityScore,
    connectionStatus = "none",
  } = item;

  const renderRequestAction = () => {
    if (connectionStatus === "connected") {
      return (
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-semibold text-semantic-success dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Connected
        </span>
      );
    }

    if (connectionStatus === "pending_sent") {
      return (
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amberwarm-50 dark:bg-amberwarm-950/60 border border-amberwarm-200 dark:border-amberwarm-800 px-3 py-2 text-xs font-semibold text-amberwarm-800 dark:text-amberwarm-300">
          <Clock className="h-4 w-4" />
          Request Sent
        </span>
      );
    }

    if (connectionStatus === "pending_received") {
      return (
        <Link
          to="/requests"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-50 dark:bg-cobalt-900/50 border border-cobalt-200 dark:border-cobalt-700 px-3 py-2 text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:bg-cobalt-100 dark:hover:bg-cobalt-900 transition"
        >
          Respond
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onSendRequest?.(item)}
        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-3 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
      >
        <Send className="h-3.5 w-3.5" />
        Send Request
      </button>
    );
  };

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-card hover:shadow-card-hover hover:border-line-strong transition-all flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Avatar name={user?.name} src={user?.avatar} size="md" />
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-ink truncate">
                {user?.name}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-ink-secondary">
                <span>{user?.experienceLevel || "Beginner"}</span>
                {user?.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-amberwarm-700 dark:text-amberwarm-400 tabular-nums">
                    <Star className="h-3 w-3 fill-amberwarm-500 text-amberwarm-500 dark:fill-amberwarm-400 dark:text-amberwarm-400" />
                    {Number(user.averageRating).toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {compatibilityScore > 0 && (
            <Badge
              variant={isMutual ? "botanical" : "cobalt"}
              size="sm"
              className="font-mono tabular-nums shrink-0"
            >
              {compatibilityScore}% {isMutual ? "Mutual" : "Match"}
            </Badge>
          )}
        </div>

        {(user?.education || user?.institution) && (
          <p className="inline-flex items-center gap-1.5 text-xs text-ink-secondary truncate max-w-full">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            {[user.education, user.institution].filter(Boolean).join(" · ")}
          </p>
        )}

        <p className="text-xs text-ink-secondary line-clamp-2 min-h-[2rem] leading-relaxed">
          {user?.bio || "Peer learner & mentor on SkillSwap."}
        </p>

        <div className="space-y-2 text-xs">
          <div>
            <span className="font-semibold text-cobalt-700 dark:text-cobalt-300">
              Offers:{" "}
            </span>
            {user?.skillsOffered?.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {user.skillsOffered.slice(0, 4).map((s) => (
                  <span
                    key={s._id || s.name}
                    className="rounded-md bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200/70 dark:border-cobalt-800 px-2 py-0.5 font-medium text-cobalt-800 dark:text-cobalt-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-ink-muted">None listed</span>
            )}
          </div>

          <div>
            <span className="font-semibold text-botanical-700 dark:text-botanical-300">
              Wants:{" "}
            </span>
            {user?.skillsWanted?.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {user.skillsWanted.slice(0, 4).map((s) => (
                  <span
                    key={s._id || s.name}
                    className="rounded-md bg-botanical-50 dark:bg-botanical-950/60 border border-botanical-200/70 dark:border-botanical-800 px-2 py-0.5 font-medium text-botanical-800 dark:text-botanical-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-ink-muted">None listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-line flex items-center gap-2">
        <Link
          to={`/users/${user?.id || user?._id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition"
        >
          <UserIcon className="h-3.5 w-3.5" />
          Profile
        </Link>
        {renderRequestAction()}
      </div>
    </article>
  );
}

export default UserCard;
