import { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  DollarSign,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  Pencil,
  Trash2,
  Clock,
  FileText,
} from 'lucide-react';
import {
  STATUSES,
  STATUS_META,
  formatDate,
  formatDateTime,
  formatSalary,
} from '../utils/formatters';

export function ApplicationDetailModal({
  application,
  onClose,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!application) return;
    setCopied(false);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const meta = STATUS_META[application.status] || STATUS_META.Applied;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(application.jobLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-lg">
        <div className="modal-header detail-header">
          <div className="company-cell">
            <div className="company-avatar company-avatar-lg" aria-hidden="true">
              {(application.company || '?').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 id="detail-modal-title">{application.company}</h2>
              <p className="modal-subtitle">{application.role}</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body detail-body">
          <div className="detail-status-row">
            <span className="detail-field-label">Current Stage</span>
            <select
              className="status-select"
              value={application.status}
              onChange={(e) => onStatusChange(application._id, e.target.value)}
              aria-label={`Change status for ${application.company}`}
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

          <div className="detail-meta-grid">
            <div className="detail-meta-box">
              <span className="detail-meta-label">
                <MapPin size={14} aria-hidden="true" /> Location
              </span>
              <span className="detail-meta-value">{application.location}</span>
            </div>

            <div className="detail-meta-box">
              <span className="detail-meta-label">
                <DollarSign size={14} aria-hidden="true" /> Salary
              </span>
              <span className="detail-meta-value">{formatSalary(application.salary)}</span>
            </div>

            <div className="detail-meta-box">
              <span className="detail-meta-label">
                <Calendar size={14} aria-hidden="true" /> Applied On
              </span>
              <span className="detail-meta-value">{formatDate(application.applicationDate)}</span>
            </div>
          </div>

          <div className="detail-section">
            <span className="detail-meta-label">
              <FileText size={14} aria-hidden="true" /> Notes &amp; Follow-up
            </span>
            <p className="detail-notes">
              {application.notes ? application.notes : 'No notes added for this application yet.'}
            </p>
          </div>

          <div className="detail-link-box">
            <span className="detail-link-url" title={application.jobLink}>
              {application.jobLink}
            </span>
            <div className="detail-link-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyLink}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <a
                href={application.jobLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <ExternalLink size={14} />
                Open
              </a>
            </div>
          </div>

          <div className="detail-timestamps">
            <span>
              <Clock size={12} aria-hidden="true" /> Added {formatDateTime(application.createdAt)}
            </span>
            <span>Updated {formatDateTime(application.updatedAt)}</span>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost danger-text"
              onClick={() => {
                onClose();
                onDelete(application);
              }}
            >
              <Trash2 size={15} />
              Delete
            </button>
            <div className="footer-spacer" />
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(application);
              }}
            >
              <Pencil size={14} />
              Edit Application
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
