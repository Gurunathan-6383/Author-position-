import { STATUS_META } from '../../lib/constants';
import { classNames } from '../../lib/format';

const OVERRIDES = {
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  booked: 'bg-[#FFF0E5] text-[#F47721] border border-[#F47721]/20',
  available: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  new: 'bg-[#FFF0E5] text-[#F47721] border border-[#F47721]/20',
  read: 'bg-slate-100 text-slate-600 border border-slate-200',
  replied: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  published: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  draft: 'bg-[#F5F3EF] text-[#4B4843] border border-[#E9E3DA]',
  filled: 'bg-[#F5F3EF] text-[#4B4843] border border-[#E9E3DA]',
  on_hold: 'bg-amber-50 text-amber-700 border border-amber-200',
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
  const tone = OVERRIDES[key] || 'bg-[#F5F3EF] text-muted border border-line';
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
