function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-12 flex flex-col items-center justify-center gap-3 shadow-card">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-cobalt-100 border-t-cobalt-700" />
      <p className="text-sm font-medium text-ink-secondary">{label}</p>
    </div>
  );
}

export default LoadingSpinner;
