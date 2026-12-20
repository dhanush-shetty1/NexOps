export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(value) {
  if (!value) return '—';
  return String(value).slice(5);
}

export function classNames(...parts) {
  return parts.filter(Boolean).join(' ');
}
