import { Search, X, LayoutGrid, List, RotateCcw } from 'lucide-react';
import { STATUSES } from '../utils/formatters';

export function FilterBar({
  searchInput,
  searchInputRef,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  hasFilters,
  onReset,
}) {
  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="text"
          className="search-input"
          placeholder="Search company, role, location..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search applications"
        />
        {searchInput ? (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="search-kbd" title="Press / to search">
            /
          </kbd>
        )}
      </div>

      <div className="filter-controls">
        <select
          className="control-select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="control-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort applications"
        >
          <option value="newest">Recently Added</option>
          <option value="oldest">Oldest Added</option>
          <option value="date_desc">Applied Date (Newest)</option>
          <option value="date_asc">Applied Date (Oldest)</option>
          <option value="salary_desc">Salary (High to Low)</option>
          <option value="salary_asc">Salary (Low to High)</option>
          <option value="company_asc">Company (A–Z)</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onReset}
            title="Clear all filters"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        )}

        <div className="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => onViewModeChange('table')}
            aria-label="Table view"
            title="Table view"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={() => onViewModeChange('cards')}
            aria-label="Card view"
            title="Card view"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
