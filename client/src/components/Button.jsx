const VARIANTS = {
  primary:
    "bg-cobalt-700 text-white hover:bg-cobalt-800 active:bg-cobalt-900 dark:bg-cobalt-500 dark:hover:bg-cobalt-600 focus-visible:ring-cobalt-500 shadow-xs",
  secondary:
    "bg-botanical-700 text-white hover:bg-botanical-800 active:bg-botanical-900 dark:bg-botanical-700 dark:hover:bg-botanical-600 focus-visible:ring-botanical-500 shadow-xs",
  outline:
    "border border-line bg-surface text-ink hover:bg-surface-muted hover:border-line-strong focus-visible:ring-cobalt-500 shadow-xs",
  danger:
    "bg-semantic-error text-white hover:bg-red-800 dark:bg-red-700 dark:hover:bg-red-600 focus-visible:ring-semantic-error shadow-xs",
  ghost:
    "text-ink-secondary hover:text-ink hover:bg-surface-muted focus-visible:ring-cobalt-500",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2.5 text-sm rounded-xl",
  lg: "px-5 py-3 text-sm rounded-xl",
};

function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          <span>Please wait...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default Button;
