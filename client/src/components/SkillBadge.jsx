import { Pencil, Trash2 } from "lucide-react";

const TONE_STYLES = {
  offered: {
    container: "border-indigo-100 bg-indigo-50/40",
    levelBadge: "bg-indigo-100 text-indigo-700",
  },
  wanted: {
    container: "border-teal-100 bg-teal-50/40",
    levelBadge: "bg-teal-100 text-teal-800",
  },
};

function SkillBadge({
  skill,
  variant = "offered",
  onEdit,
  onDelete,
  disabled = false,
}) {
  const style = TONE_STYLES[variant] || TONE_STYLES.offered;
  const level =
    variant === "offered" ? skill.proficiency : skill.currentLevel;
  const note =
    variant === "offered" ? skill.description : skill.learningGoal;

  return (
    <div
      className={`rounded-xl border p-4 transition hover:shadow-sm ${style.container}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-semibold text-slate-900 truncate">
              {skill.name}
            </h4>
            {level && (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style.levelBadge}`}
              >
                {level}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {skill.category || "Other"}
          </p>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onEdit(skill)}
                aria-label={`Edit ${skill.name}`}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600 disabled:opacity-50 transition"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onDelete(skill)}
                aria-label={`Remove ${skill.name}`}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-50 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {note && (
        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{note}</p>
      )}
    </div>
  );
}

export default SkillBadge;
