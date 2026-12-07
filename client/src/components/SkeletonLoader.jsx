function SkeletonLoader({ count = 3, columns = "grid-cols-1 md:grid-cols-3" }) {
  return (
    <div className={`grid ${columns} gap-5`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-line bg-surface p-5 space-y-4 animate-pulse shadow-card"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-surface-subtle shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded-md bg-surface-subtle" />
              <div className="h-3 w-1/2 rounded-md bg-surface-muted" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full rounded-md bg-surface-muted" />
            <div className="h-3 w-4/5 rounded-md bg-surface-muted" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-9 flex-1 rounded-xl bg-surface-muted" />
            <div className="h-9 flex-1 rounded-xl bg-surface-subtle" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default SkeletonLoader;
