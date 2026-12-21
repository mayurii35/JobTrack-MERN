import { STATUSES, STATUS_META } from '../utils/formatters';

export function StatusDistributionBar({ stats }) {
  const total = stats.total || 0;
  if (total === 0) return null;

  return (
    <div className="pipeline-card" aria-label="Pipeline distribution">
      <div className="pipeline-header">
        <span className="pipeline-title">Pipeline Breakdown</span>
        <span className="pipeline-total">{total} total applications</span>
      </div>
      <div className="pipeline-bar">
        {STATUSES.map((status) => {
          const count = stats.byStatus?.[status] || 0;
          if (!count) return null;
          const pct = (count / total) * 100;
          return (
            <div
              key={status}
              className="pipeline-segment"
              style={{
                width: `${pct}%`,
                backgroundColor: STATUS_META[status].color,
              }}
              title={`${status}: ${count} (${Math.round(pct)}%)`}
            />
          );
        })}
      </div>
      <div className="pipeline-legend">
        {STATUSES.map((status) => {
          const count = stats.byStatus?.[status] || 0;
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={status} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: STATUS_META[status].color }}
              />
              <span className="legend-name">{status}</span>
              <span className="legend-count">
                {count} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
