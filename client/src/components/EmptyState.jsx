import { Briefcase, SearchX, Plus, RotateCcw } from 'lucide-react';

export function EmptyState({ hasFilters, onAdd, onReset }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        {hasFilters ? <SearchX size={28} /> : <Briefcase size={28} />}
      </div>
      <h3>{hasFilters ? 'No matching applications' : 'Start tracking your job search'}</h3>
      <p>
        {hasFilters
          ? 'No applications match your current search or filter criteria. Try adjusting them.'
          : 'Add your first job application to monitor stages, interviews, compensation, and response rates.'}
      </p>
      <div className="empty-actions">
        {hasFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            <RotateCcw size={15} />
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} />
            Add First Application
          </button>
        )}
      </div>
    </div>
  );
}
