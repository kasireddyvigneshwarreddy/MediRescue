const STATUS_MAP = {
  confirmed: { label: 'Confirmed', className: 'badge-green' },
  pending: { label: 'Pending', className: 'badge-amber' },
  completed: { label: 'Completed', className: 'badge-blue' },
  cancelled: { label: 'Cancelled', className: 'badge-red' },
  active: { label: 'Active', className: 'badge-green' },
  inactive: { label: 'Inactive', className: 'badge-red' },
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const config = STATUS_MAP[key] || { label: status || 'Unknown', className: 'badge-blue' };
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}
