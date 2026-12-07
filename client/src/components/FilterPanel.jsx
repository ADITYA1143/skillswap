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
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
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
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-600 focus:outline-none"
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
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div>{summaryText}</div>
          {hasActiveFilters && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="font-semibold text-indigo-600 hover:underline"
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
