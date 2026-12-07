const VARIANTS = {
  primary:
    "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600 shadow-sm",
  secondary:
    "bg-violet-600 text-white hover:bg-violet-700 focus:ring-violet-600 shadow-sm",
  outline:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-indigo-600",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus:ring-red-600 shadow-sm",
  ghost: "text-slate-600 hover:bg-slate-100 focus:ring-slate-400",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2 text-sm rounded-xl",
  lg: "px-6 py-3 text-sm rounded-xl",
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
      className={`inline-flex items-center justify-center gap-2 font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...rest}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}

export default Button;
