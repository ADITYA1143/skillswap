const BADGE_VARIANTS = {
  cobalt:
    "bg-cobalt-50 text-cobalt-700 border-cobalt-200/80 dark:bg-cobalt-900/50 dark:text-cobalt-300 dark:border-cobalt-700/70",
  botanical:
    "bg-botanical-50 text-botanical-700 border-botanical-200/80 dark:bg-botanical-900/50 dark:text-botanical-300 dark:border-botanical-700/70",
  amber:
    "bg-amberwarm-50 text-amberwarm-800 border-amberwarm-200/80 dark:bg-amberwarm-950/60 dark:text-amberwarm-300 dark:border-amberwarm-700/60",
  neutral:
    "bg-surface-muted text-ink-secondary border-line",
  success:
    "bg-emerald-50 text-semantic-success border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
  warning:
    "bg-amberwarm-50 text-semantic-warning border-amberwarm-200/80 dark:bg-amberwarm-950/60 dark:text-amberwarm-300 dark:border-amberwarm-700/60",
  error:
    "bg-red-50 text-semantic-error border-red-200/80 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/70",
  info:
    "bg-sky-50 text-semantic-info border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70",
};

const BADGE_SIZES = {
  sm: "px-2 py-0.5 text-[11px]",
  md: "px-2.5 py-0.5 text-xs",
};

function Badge({
  children,
  variant = "neutral",
  size = "md",
  dot = false,
  className = "",
}) {
  const variantClasses = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;
  const sizeClasses = BADGE_SIZES[size] || BADGE_SIZES.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-tight ${variantClasses} ${sizeClasses} ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current opacity-85"
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
