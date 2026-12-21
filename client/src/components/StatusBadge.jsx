import { STATUS_META } from '../utils/formatters';

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Applied;
  return (
    <span
      className="status-badge"
      style={{
        color: meta.color,
        backgroundColor: meta.bg,
        borderColor: meta.border,
      }}
    >
      <span className="status-dot" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  );
}
