import { useEffect, useState } from 'react';
import { X, AlertCircle, Loader2 } from 'lucide-react';
import { STATUSES, toDateInputValue } from '../utils/formatters';

const DEFAULT_FORM = {
  company: '',
  role: '',
  location: '',
  salary: '',
  applicationDate: toDateInputValue(),
  jobLink: '',
  status: 'Applied',
  notes: '',
};

function validateForm(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company name is required';
  if (!values.role.trim()) errors.role = 'Role title is required';
  if (!values.location.trim()) errors.location = 'Location is required';

  if (values.salary === '' || values.salary === null) {
    errors.salary = 'Salary is required';
  } else if (Number.isNaN(Number(values.salary)) || Number(values.salary) < 0) {
    errors.salary = 'Salary must be a non-negative number';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required';
  }

  if (!values.jobLink.trim()) {
    errors.jobLink = 'Job link is required';
  } else {
    try {
      const parsed = new URL(values.jobLink.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.jobLink = 'URL must start with http:// or https://';
      }
    } catch {
      errors.jobLink = 'Enter a valid URL (e.g. https://company.com/jobs/1)';
    }
  }

  if (values.notes.length > 2000) {
    errors.notes = 'Notes cannot exceed 2000 characters';
  }

  return errors;
}

export function ApplicationFormModal({ isOpen, onClose, onSubmit, initialData, submitting }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);

  const isEdit = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        company: initialData.company || '',
        role: initialData.role || '',
        location: initialData.location || '',
        salary: initialData.salary ?? '',
        applicationDate: toDateInputValue(initialData.applicationDate),
        jobLink: initialData.jobLink || '',
        status: initialData.status || 'Applied',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        applicationDate: toDateInputValue(),
      });
    }
    setErrors({});
    setServerErrors([]);
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setServerErrors([]);
    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      salary: Number(form.salary),
      applicationDate: form.applicationDate,
      jobLink: form.jobLink.trim(),
      status: form.status,
      notes: form.notes.trim(),
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      if (err.errors?.length) {
        setServerErrors(err.errors);
      } else {
        setServerErrors([err.message || 'Unable to save application']);
      }
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div>
            <h2 id="application-modal-title">
              {isEdit ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="modal-subtitle">
              {isEdit
                ? 'Update details, stage, or notes for this opportunity.'
                : 'Log a new role so you can track every step of your search.'}
            </p>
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

        <form onSubmit={handleSubmit} className="modal-body" noValidate>
          {serverErrors.length > 0 && (
            <div className="alert-error" role="alert">
              <AlertCircle size={16} />
              <ul>
                {serverErrors.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="company">
                Company <span className="required">*</span>
              </label>
              <input
                id="company"
                name="company"
                type="text"
                placeholder="e.g. Stripe"
                value={form.company}
                onChange={handleChange}
                className={errors.company ? 'input-error' : ''}
                autoFocus
              />
              {errors.company && <span className="field-error">{errors.company}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="role">
                Role <span className="required">*</span>
              </label>
              <input
                id="role"
                name="role"
                type="text"
                placeholder="e.g. Full Stack Engineer"
                value={form.role}
                onChange={handleChange}
                className={errors.role ? 'input-error' : ''}
              />
              {errors.role && <span className="field-error">{errors.role}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="location">
                Location <span className="required">*</span>
              </label>
              <input
                id="location"
                name="location"
                type="text"
                placeholder="e.g. Remote / Bengaluru"
                value={form.location}
                onChange={handleChange}
                className={errors.location ? 'input-error' : ''}
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="salary">
                Annual Salary (USD) <span className="required">*</span>
              </label>
              <input
                id="salary"
                name="salary"
                type="number"
                min="0"
                step="1000"
                placeholder="e.g. 95000"
                value={form.salary}
                onChange={handleChange}
                className={errors.salary ? 'input-error' : ''}
              />
              {errors.salary && <span className="field-error">{errors.salary}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="applicationDate">
                Application Date <span className="required">*</span>
              </label>
              <input
                id="applicationDate"
                name="applicationDate"
                type="date"
                value={form.applicationDate}
                onChange={handleChange}
                className={errors.applicationDate ? 'input-error' : ''}
              />
              {errors.applicationDate && (
                <span className="field-error">{errors.applicationDate}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="jobLink">
                Job Posting URL <span className="required">*</span>
              </label>
              <input
                id="jobLink"
                name="jobLink"
                type="url"
                placeholder="https://company.com/careers/role"
                value={form.jobLink}
                onChange={handleChange}
                className={errors.jobLink ? 'input-error' : ''}
              />
              {errors.jobLink && <span className="field-error">{errors.jobLink}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="notes">
                Notes <span className="optional">(optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                maxLength={2000}
                placeholder="Recruiter contact, referral details, interview feedback, next steps..."
                value={form.notes}
                onChange={handleChange}
                className={errors.notes ? 'input-error' : ''}
              />
              <div className="field-footer">
                {errors.notes ? (
                  <span className="field-error">{errors.notes}</span>
                ) : (
                  <span className="field-hint">Keep track of follow-ups or interview prep.</span>
                )}
                <span className="char-count">{form.notes.length}/2000</span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={15} className="spin" />}
              {isEdit ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
