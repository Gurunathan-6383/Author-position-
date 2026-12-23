import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Clock3,
  ExternalLink,
  FileText,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { displayPositionLabel, formatMoney } from '../../lib/format';

const LEVEL_STYLES = {
  SCI: 'bg-[#FFF0E5] text-[#F47721] border-[#F47721]/20',
  SCIE: 'bg-navy-50 text-navy-900 border-navy-100',
  Scopus: 'bg-[#FFF0E5] text-[#F47721] border-[#F47721]/15',
  EI: 'bg-gold/20 text-navy border-gold/40',
};

export default function ResearchPaperCard({ paper }) {
  const { settings } = useSettings();
  const available = paper.available_positions || [];
  const fullyBooked = available.length === 0;
  const levelStyle = LEVEL_STYLES[paper.publication_level] || 'bg-navy-50 text-navy-900 border-navy-100';

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <div className="flex gap-4 p-5 pb-4">
        <div className="relative flex h-[104px] w-[80px] flex-none flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br from-[#F7F1EA] via-[#F2EAE1] to-[#ECDDD0] p-2.5 text-navy-900 shadow-md">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_10%,rgba(255,255,255,0.18),transparent_50%)]" />
          <FileText size={17} className="relative text-[#F47721]" />
          <div className="relative">
            <p className="text-[7px] font-bold uppercase tracking-[0.2em] text-muted">Journal</p>
            <p className="mt-1 text-[11px] font-semibold leading-tight">{paper.publication_level}</p>
            {paper.quartile ? <p className="text-[9px] font-medium text-muted">{paper.quartile}</p> : null}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`badge border ${levelStyle}`}>
              <BadgeCheck size={11} />
              {paper.publication_level}
            </span>
            {paper.quartile ? <span className="badge badge-navy">{paper.quartile}</span> : null}
            <span className="badge badge-gold">{paper.issue_type}</span>
            {fullyBooked ? <span className="badge badge-slate">Fully booked</span> : null}
          </div>

          <h3 className="mt-2.5 line-clamp-2 font-display text-[17px] font-semibold leading-snug text-navy-900">
            <Link to={`/research-papers/${paper.id}`} className="transition group-hover:text-[#F47721]">
              {paper.title}
            </Link>
          </h3>

          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-snug text-muted">
            <Layers size={12} className="shrink-0" />
            <span className="line-clamp-1">{paper.target_journal}</span>
            {paper.journal_link ? (
              <a
                href={paper.journal_link}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="shrink-0 text-[#F47721] hover:text-[#DF6417]"
                title="Open journal page"
                aria-label="Open target journal page"
              >
                <ExternalLink size={12} />
              </a>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mx-5 grid grid-cols-2 gap-2 rounded-xl border border-line/70 bg-light p-3">
        <div className="flex items-start gap-2">
          <Clock3 size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Acceptance</p>
            <p className="truncate text-[11px] font-semibold text-ink">{paper.acceptance_duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CalendarClock size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Publication</p>
            <p className="truncate text-[11px] font-semibold text-ink">{paper.publication_duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Payment</p>
            <p className="truncate text-[11px] font-semibold text-ink">{paper.payment_terms}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Users size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Open positions</p>
            <p className="truncate text-[11px] font-semibold text-ink">
              {available.length} of {paper.total_positions}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          Position-wise cost
        </p>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {(paper.positions || []).map((position) => (
            <li key={position.id} className="flex items-center justify-between gap-2 text-[11.5px]">
              <span
                className={
                  position.status === 'available'
                    ? 'font-medium text-ink'
                    : 'text-muted/60 line-through decoration-line/80'
                }
              >
                {displayPositionLabel(position).replace(' Author', '')}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className={
                    position.status === 'available' ? 'font-semibold text-navy-900' : 'text-muted/60'
                  }
                >
                  {formatMoney(position.price, settings.currency_symbol)}
                </span>
                {position.status !== 'available' ? (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide ${
                      position.status === 'pending'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-[#F5F3EF] text-muted border border-line'
                    }`}
                  >
                    {position.status === 'pending' ? 'Hold' : 'Filled'}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
            {fullyBooked ? 'Availability' : 'Starting from'}
          </p>
          <p className="text-[17px] font-bold text-navy-900">
            {fullyBooked ? 'Fully booked' : formatMoney(paper.from_price, settings.currency_symbol)}
          </p>
        </div>
        <Link to={`/research-papers/${paper.id}`} className="btn btn-primary btn-sm">
          View details
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
