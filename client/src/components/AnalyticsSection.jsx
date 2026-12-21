import { BarChart3, Wallet, Award, Target, ArrowUpRight } from 'lucide-react';
import { formatMonthLabel, formatSalary } from '../utils/formatters';

export function AnalyticsSection({ stats }) {
  if (!stats || !stats.total) return null;

  const trend = stats.monthlyTrend || [];
  const maxCount = Math.max(...trend.map((d) => d.count), 1);

  return (
    <section className="analytics-grid" aria-label="Application analytics">
      <div className="analytics-card">
        <div className="analytics-header">
          <div className="analytics-title-wrap">
            <BarChart3 size={16} className="analytics-icon" aria-hidden="true" />
            <h2 className="analytics-title">Monthly Activity</h2>
          </div>
          <span className="analytics-badge">
            Last {trend.length || 1} {trend.length === 1 ? 'month' : 'months'}
          </span>
        </div>

        {trend.length === 0 ? (
          <p className="analytics-empty">Add applications to visualize your monthly pace.</p>
        ) : (
          <div className="bar-chart" role="img" aria-label="Applications submitted per month">
            {trend.map((item) => {
              const heightPct = Math.max((item.count / maxCount) * 100, 12);
              return (
                <div key={item.month} className="bar-col" title={`${item.month}: ${item.count}`}>
                  <span className="bar-count">{item.count}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${heightPct}%` }} />
                  </div>
                  <span className="bar-label">{formatMonthLabel(item.month)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="analytics-card">
        <div className="analytics-header">
          <div className="analytics-title-wrap">
            <Target size={16} className="analytics-icon" aria-hidden="true" />
            <h2 className="analytics-title">Compensation &amp; Funnel</h2>
          </div>
          <span className="analytics-badge">Live aggregates</span>
        </div>

        <div className="insight-grid">
          <div className="insight-item">
            <span className="insight-label">
              <Wallet size={13} aria-hidden="true" /> Avg Target Salary
            </span>
            <span className="insight-value">{formatSalary(stats.salary?.average)}</span>
          </div>

          <div className="insight-item">
            <span className="insight-label">
              <ArrowUpRight size={13} aria-hidden="true" /> Highest Package
            </span>
            <span className="insight-value">{formatSalary(stats.salary?.max)}</span>
          </div>

          <div className="insight-item">
            <span className="insight-label">
              <Target size={13} aria-hidden="true" /> Interview Rate
            </span>
            <span className="insight-value">{stats.interviewRate ?? 0}%</span>
            <div className="mini-meter">
              <div
                className="mini-meter-fill meter-interview"
                style={{ width: `${Math.min(stats.interviewRate ?? 0, 100)}%` }}
              />
            </div>
          </div>

          <div className="insight-item">
            <span className="insight-label">
              <Award size={13} aria-hidden="true" /> Offer Rate
            </span>
            <span className="insight-value">{stats.offerRate ?? 0}%</span>
            <div className="mini-meter">
              <div
                className="mini-meter-fill meter-selected"
                style={{ width: `${Math.min(stats.offerRate ?? 0, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
