import { STATUS_META } from '../../lib/constants';
import { classNames } from '../../lib/format';

const OVERRIDES = {
  pending: 'badge-gold',
  approved: 'badge-royal',
  rejected: 'badge-rose',
  booked: 'badge-navy',
  available: 'badge-gold',
  new: 'badge-gold',
  read: 'badge-royal',
  replied: 'badge-royal',
  published: 'badge-royal',
  draft: 'badge-slate',
  filled: 'badge-slate',
  on_hold: 'badge-royal',
};

const LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  booked: 'Booked',
  available: 'Available',
  new: 'New',
  read: 'Read',
  replied: 'Replied',
  published: 'Published',
  draft: 'Draft',
  filled: 'Filled',
  on_hold: 'On hold',
};

export default function StatusBadge({ status, label, className }) {
  const key = String(status || '').toLowerCase();
  const tone = OVERRIDES[key] || STATUS_META[key]?.tone || 'badge-slate';
  const text = label || LABELS[key] || STATUS_META[key]?.label || status || '—';
  return (
    <span className={classNames('badge', tone, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {text}
    </span>
  );
}

export function PositionStatusBadge({ status }) {
  if (status === 'available') return <StatusBadge status="available" />;
  if (status === 'pending') return <StatusBadge status="on_hold" />;
  return <StatusBadge status="filled" />;
}
