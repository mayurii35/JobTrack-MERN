import { ExternalLink, Pencil, Trash2, MapPin, Calendar, DollarSign } from 'lucide-react';
import { STATUSES, STATUS_META, formatDate, formatSalary } from '../utils/formatters';

export function ApplicationCardGrid({ applications, onView, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="cards-grid">
      {applications.map((app) => {
        const meta = STATUS_META[app.status] || STATUS_META.Applied;
        return (
          <article key={app._id} className="job-card job-card-clickable" onClick={() => onView(app)}>
            <div className="job-card-header">
              <div className="company-cell">
                <div className="company-avatar" aria-hidden="true">
                  {(app.company || '?').charAt(0).toUpperCase()}
                </div>
                <div className="company-info">
                  <h3 className="company-name">{app.company}</h3>
                  <p className="role-name">{app.role}</p>
                </div>
              </div>
              <select
                className="status-select"
                value={app.status}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onStatusChange(app._id, e.target.value)}
                aria-label={`Change status for ${app.company}`}
                style={{
                  color: meta.color,
                  backgroundColor: meta.bg,
                  borderColor: meta.border,
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="job-card-meta">
              <span>
                <MapPin size={14} aria-hidden="true" />
                {app.location}
              </span>
              <span>
                <DollarSign size={14} aria-hidden="true" />
                {formatSalary(app.salary)}
              </span>
              <span>
                <Calendar size={14} aria-hidden="true" />
                {formatDate(app.applicationDate)}
              </span>
            </div>

            {app.notes && <p className="job-card-notes">{app.notes}</p>}

            <div className="job-card-footer" onClick={(e) => e.stopPropagation()}>
              <a
                href={app.jobLink}
                target="_blank"
                rel="noopener noreferrer"
                className="link-inline"
              >
                <ExternalLink size={14} />
                Job Posting
              </a>
              <div className="row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onEdit(app)}
                  aria-label={`Edit ${app.company} application`}
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  onClick={() => onDelete(app)}
                  aria-label={`Delete ${app.company} application`}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
