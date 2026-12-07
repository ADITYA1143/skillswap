import { Pencil, Trash2 } from "lucide-react";

const TONE_STYLES = {
  offered: {
    container:
      "border-cobalt-200 bg-cobalt-50/75 dark:border-cobalt-800/80 dark:bg-cobalt-950/50",
    levelBadge:
      "bg-cobalt-100 text-cobalt-900 border border-cobalt-200/80 dark:bg-cobalt-900/70 dark:text-cobalt-200 dark:border-cobalt-700/70",
    categoryText: "text-cobalt-700 dark:text-cobalt-300",
  },
  wanted: {
    container:
      "border-botanical-200 bg-botanical-50/75 dark:border-botanical-800/80 dark:bg-botanical-950/45",
    levelBadge:
      "bg-botanical-100 text-botanical-900 border border-botanical-200/80 dark:bg-botanical-900/70 dark:text-botanical-200 dark:border-botanical-700/70",
    categoryText: "text-botanical-700 dark:text-botanical-300",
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
      className={`rounded-xl border p-4 transition-all duration-150 hover:shadow-card ${style.container}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display font-semibold text-ink truncate">
              {skill.name}
            </h4>
            {level && (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.levelBadge}`}
              >
                {level}
              </span>
            )}
          </div>
          <p className={`mt-1 text-xs font-medium ${style.categoryText}`}>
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
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface hover:text-cobalt-700 dark:hover:text-cobalt-300 disabled:opacity-50 transition"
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
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface hover:text-semantic-error dark:hover:text-red-400 disabled:opacity-50 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {note && (
        <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
          {note}
        </p>
      )}
    </div>
  );
}

export default SkillBadge;
