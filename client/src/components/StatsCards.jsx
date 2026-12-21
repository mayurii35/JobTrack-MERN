import { Layers, Send, CalendarClock, Trophy, XCircle, TrendingUp } from 'lucide-react';

const CARD_DEFS = [
  { key: 'total', label: 'Total', statusFilter: '', icon: Layers, accent: 'total' },
  { key: 'Applied', label: 'Applied', statusFilter: 'Applied', icon: Send, accent: 'applied' },
  {
    key: 'Interview',
    label: 'Interview',
    statusFilter: 'Interview',
    icon: CalendarClock,
    accent: 'interview',
  },
  {
    key: 'Selected',
    label: 'Selected',
    statusFilter: 'Selected',
    icon: Trophy,
    accent: 'selected',
  },
  {
    key: 'Rejected',
    label: 'Rejected',
    statusFilter: 'Rejected',
    icon: XCircle,
    accent: 'rejected',
  },
];

export function StatsCards({ stats, activeStatus, onSelectStatus }) {
  return (
    <section className="stats-grid" aria-label="Application summary statistics">
      {CARD_DEFS.map(({ key, label, statusFilter, icon: Icon, accent }) => {
        const value = key === 'total' ? stats.total : stats.byStatus?.[key] ?? 0;
        const isActive = statusFilter === activeStatus && (statusFilter !== '' || activeStatus === '');

        return (
          <button
            key={key}
            type="button"
            className={`stat-card stat-${accent} ${
              statusFilter && activeStatus === statusFilter ? 'stat-active' : ''
            } ${key === 'total' && !activeStatus ? 'stat-active' : ''}`}
            onClick={() => onSelectStatus(statusFilter)}
            aria-pressed={isActive}
          >
            <div className="stat-top">
              <span className="stat-label">{label}</span>
              <span className="stat-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
            </div>
            <div className="stat-value">{value}</div>
          </button>
        );
      })}

      <div className="stat-card stat-rate">
        <div className="stat-top">
          <span className="stat-label">Response Rate</span>
          <span className="stat-icon" aria-hidden="true">
            <TrendingUp size={16} />
          </span>
        </div>
        <div className="stat-value">{stats.responseRate ?? 0}%</div>
      </div>
    </section>
  );
}
