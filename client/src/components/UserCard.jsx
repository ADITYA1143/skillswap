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
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-50 border border-green-200 px-3 py-2 text-xs font-semibold text-green-700">
          <CheckCircle2 className="h-4 w-4" />
          Connected
        </span>
      );
    }

    if (connectionStatus === "pending_sent") {
      return (
        <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
          <Clock className="h-4 w-4" />
          Request Sent
        </span>
      );
    }

    if (connectionStatus === "pending_received") {
      return (
        <Link
          to="/requests"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          Respond
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onSendRequest?.(item)}
        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
      >
        <Send className="h-3.5 w-3.5" />
        Send Request
      </button>
    );
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Avatar name={user?.name} src={user?.avatar} size="md" />
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 truncate">
                {user?.name}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
                <span>{user?.experienceLevel || "Beginner"}</span>
                {user?.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-medium">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {Number(user.averageRating).toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {compatibilityScore > 0 && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0 ${
                isMutual
                  ? "bg-indigo-600 text-white"
                  : "bg-teal-50 text-teal-800 border border-teal-200"
              }`}
            >
              {compatibilityScore}% {isMutual ? "Mutual" : "Match"}
            </span>
          )}
        </div>

        {(user?.education || user?.institution) && (
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 truncate max-w-full">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {[user.education, user.institution].filter(Boolean).join(" · ")}
          </p>
        )}

        <p className="text-xs text-slate-600 line-clamp-2 min-h-[2rem] leading-relaxed">
          {user?.bio || "Peer learner & mentor on SkillSwap."}
        </p>

        <div className="space-y-2 text-xs">
          <div>
            <span className="font-semibold text-slate-500">Offers: </span>
            {user?.skillsOffered?.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {user.skillsOffered.slice(0, 4).map((s) => (
                  <span
                    key={s._id || s.name}
                    className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-slate-400">None listed</span>
            )}
          </div>

          <div>
            <span className="font-semibold text-slate-500">Wants: </span>
            {user?.skillsWanted?.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {user.skillsWanted.slice(0, 4).map((s) => (
                  <span
                    key={s._id || s.name}
                    className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-800"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-slate-400">None listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
        <Link
          to={`/users/${user?.id || user?._id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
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
