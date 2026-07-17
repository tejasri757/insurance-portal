export function formatCurrency(value) {
  const num = Number(value) || 0;
  return `$${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const LOB_LABELS = {
  AUTO: 'Auto',
  HOME: 'Home',
  COMMERCIAL: 'Commercial',
  WORKERS_COMP: "Workers' Comp",
};

export function formatLob(lob) {
  return LOB_LABELS[lob] ?? lob;
}
