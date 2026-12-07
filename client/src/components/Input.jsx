function Input({
  label,
  id,
  error,
  helperText,
  className = "",
  ...rest
}) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-ink mb-1.5 tracking-tight"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 transition-colors duration-150 ${
          error
            ? "border-semantic-error/60 focus:border-semantic-error focus:ring-red-600/15"
            : "border-line hover:border-line-strong focus:border-cobalt-600 focus:ring-cobalt-600/15"
        } ${className}`}
        {...rest}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-semantic-error">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="mt-1.5 text-xs text-ink-muted">{helperText}</p>
      )}
    </div>
  );
}

export default Input;
