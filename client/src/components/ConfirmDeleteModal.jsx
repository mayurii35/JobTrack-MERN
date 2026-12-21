import { useEffect } from 'react';
import { Trash2, X, Loader2 } from 'lucide-react';

export function ConfirmDeleteModal({ application, onClose, onConfirm, submitting }) {
  useEffect(() => {
    if (!application) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, submitting, onClose]);

  if (!application) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card modal-sm">
        <div className="modal-header">
          <div className="delete-icon-wrap">
            <Trash2 size={18} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <h2 id="delete-modal-title" className="delete-title">
            Delete application?
          </h2>
          <p className="delete-text">
            Are you sure you want to remove <strong>{application.role}</strong> at{' '}
            <strong>{application.company}</strong>? This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(application)}
            disabled={submitting}
          >
            {submitting && <Loader2 size={15} className="spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
