export const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

export const STATUS_META = {
  Applied: {
    label: 'Applied',
    color: 'var(--status-applied)',
    bg: 'var(--status-applied-bg)',
    border: 'var(--status-applied-border)',
  },
  Interview: {
    label: 'Interview',
    color: 'var(--status-interview)',
    bg: 'var(--status-interview-bg)',
    border: 'var(--status-interview-border)',
  },
  Selected: {
    label: 'Selected',
    color: 'var(--status-selected)',
    bg: 'var(--status-selected-bg)',
    border: 'var(--status-selected-border)',
  },
  Rejected: {
    label: 'Rejected',
    color: 'var(--status-rejected)',
    bg: 'var(--status-rejected-bg)',
    border: 'var(--status-rejected-border)',
  },
};

export function formatSalary(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return new Date().toISOString().slice(0, 10);
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function formatMonthLabel(yearMonth) {
  if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) return yearMonth || '';
  const [year, month] = yearMonth.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
}

export function formatDateTime(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function exportApplicationsToCsv(applications) {
  const headers = ['Company', 'Role', 'Location', 'Salary', 'Application Date', 'Status', 'Job Link', 'Notes'];
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = applications.map((app) => [
    app.company,
    app.role,
    app.location,
    app.salary,
    toDateInputValue(app.applicationDate),
    app.status,
    app.jobLink,
    app.notes || '',
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `jobtrack-applications-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
