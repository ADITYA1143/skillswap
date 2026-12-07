const BADGE_VARIANTS = {
  cobalt: "bg-cobalt-50 text-cobalt-700 border-cobalt-200/80",
  botanical: "bg-botanical-50 text-botanical-700 border-botanical-200/80",
  amber: "bg-amberwarm-50 text-amberwarm-800 border-amberwarm-200/80",
  neutral: "bg-surface-muted text-ink-secondary border-line",
  success: "bg-emerald-50 text-semantic-success border-emerald-200/80",
  warning: "bg-amberwarm-50 text-semantic-warning border-amberwarm-200/80",
  error: "bg-red-50 text-semantic-error border-red-200/80",
  info: "bg-sky-50 text-semantic-info border-sky-200/80",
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
          className="h-1.5 w-1.5 rounded-full bg-current opacity-80"
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
