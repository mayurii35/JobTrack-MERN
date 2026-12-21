import { ExternalLink, Pencil, Trash2, MapPin } from 'lucide-react';
import { STATUSES, STATUS_META, formatDate, formatSalary } from '../utils/formatters';

export function ApplicationTable({ applications, onView, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="app-table">
          <thead>
            <tr>
              <th>Company &amp; Role</th>
              <th>Location</th>
              <th>Salary</th>
              <th>Applied</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const meta = STATUS_META[app.status] || STATUS_META.Applied;
              return (
                <tr key={app._id} className="row-clickable" onClick={() => onView(app)}>
                  <td>
                    <div className="company-cell">
                      <div className="company-avatar" aria-hidden="true">
                        {(app.company || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="company-info">
                        <div className="company-name">{app.company}</div>
                        <div className="role-name">{app.role}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="location-cell">
                      <MapPin size={13} aria-hidden="true" />
                      {app.location}
                    </span>
                  </td>
                  <td className="salary-cell">{formatSalary(app.salary)}</td>
                  <td className="date-cell">{formatDate(app.applicationDate)}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <select
                      className="status-select"
                      value={app.status}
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
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="row-actions">
                      <a
                        href={app.jobLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-btn"
                        aria-label={`Open job link for ${app.company}`}
                        title="Open job posting"
                      >
                        <ExternalLink size={15} />
                      </a>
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
