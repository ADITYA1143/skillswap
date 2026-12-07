import SearchBar from "./SearchBar";

function FilterPanel({
  search,
  onSearchChange,
  searchPlaceholder,
  filters = [],
  summaryText,
  hasActiveFilters = false,
  onReset,
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card space-y-3.5">
      <div className="flex flex-col md:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
        />

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <select
              key={filter.label}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              aria-label={filter.label}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink hover:border-line-strong focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/15 transition-colors"
            >
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>

      {(summaryText || hasActiveFilters) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <div>{summaryText}</div>
          {hasActiveFilters && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="font-semibold text-cobalt-700 hover:text-cobalt-800 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default FilterPanel;
