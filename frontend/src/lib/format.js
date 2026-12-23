export function formatMoney(value, symbol = '₹') {
  const number = Number(value);
  if (!Number.isFinite(number)) return `${symbol}0`;
  return `${symbol}${number.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

// Position fees are configured by the admin. Until a fee is set, show a neutral label.
export function formatFee(value, symbol = '₹') {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return 'On request';
  return formatMoney(number, symbol);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
}

export function whatsappLink(number, message = '') {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return '#';
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

export function telLink(number) {
  const cleaned = String(number || '').replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function truncate(value, length = 80) {
  const text = String(value || '');
  return text.length > length ? `${text.slice(0, length).trim()}…` : text;
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}

// Normalize author-position labels for consistent public display (e.g. "1st Author" -> "Author 1").
// Uses position_number when available; does not modify stored records.
export function displayPositionLabel(position) {
  if (!position) return '';
  const label = String(position.position_label ?? position.label ?? '').trim();
  const num = Number(position.position_number ?? position.positionNumber);

  if (Number.isFinite(num) && num > 0) {
    if (!label || /author/i.test(label) || /^(1st|2nd|3rd|\d+th)\b/i.test(label)) {
      return `Author ${num}`;
    }
    return label;
  }

  const match = label.match(/^(\d+)(?:st|nd|rd|th)?\s+author$/i) || label.match(/^author\s+(\d+)$/i);
  if (match) return `Author ${Number(match[1])}`;

  const anyNumber = label.match(/(\d+)/);
  if (anyNumber && /author/i.test(label)) return `Author ${Number(anyNumber[1])}`;

  return label;
}
