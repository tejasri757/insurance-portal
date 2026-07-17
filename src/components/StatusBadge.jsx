const STATUS_STYLES = {
  ACTIVE: 'badge-green',
  APPROVED: 'badge-green',
  QUOTE: 'badge-blue',
  FNOL: 'badge-blue',
  UNDER_REVIEW: 'badge-amber',
  CANCELLED: 'badge-red',
  REJECTED: 'badge-red',
  CLOSED: 'badge-gray',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] ?? 'badge-gray';
  const label = String(status).replace(/_/g, ' ');
  return <span className={`badge ${cls}`}>{label}</span>;
}
