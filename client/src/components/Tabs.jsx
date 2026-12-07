function Tabs({ tabs = [], activeTab, onChange, className = "" }) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface-muted p-1 ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-500 ${
              isActive
                ? "bg-surface text-ink shadow-xs border border-line/80"
                : "text-ink-secondary hover:text-ink hover:bg-surface/60 border border-transparent"
            }`}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                  isActive
                    ? "bg-cobalt-50 text-cobalt-700 dark:bg-cobalt-900/60 dark:text-cobalt-300"
                    : "bg-surface text-ink-muted"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
