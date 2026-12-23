import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  Clock3,
  ExternalLink,
  ShieldCheck,
  Users,
} from 'lucide-react';
import BookCover from '../ui/BookCover';
import { useSettings } from '../../context/SettingsContext';
import { displayPositionLabel, formatFee } from '../../lib/format';

export default function BookChapterCard({ chapter }) {
  const { settings } = useSettings();
  const available = chapter.available_positions || [];
  const fullyBooked = available.length === 0;

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <div className="flex gap-4 p-5 pb-4">
        <BookCover
          title={chapter.title}
          bookName={chapter.book_name}
          className="h-[108px] w-[81px]"
          compact
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="badge badge-royal">
              <BadgeCheck size={11} />
              {chapter.indexing}
            </span>
            {chapter.quartile ? <span className="badge badge-navy">{chapter.quartile}</span> : null}
            {fullyBooked ? <span className="badge badge-slate">Fully booked</span> : null}
          </div>

          <h3 className="mt-2.5 line-clamp-2 font-display text-[17px] font-semibold leading-snug text-navy-900">
            <Link to={`/book-chapters/${chapter.id}`} className="transition group-hover:text-[#F47721]">
              {chapter.title}
            </Link>
          </h3>

          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-snug text-muted">
            <BookOpen size={12} className="shrink-0" />
            <span className="line-clamp-1">{chapter.book_name}</span>
            {chapter.chapter_link ? (
              <a
                href={chapter.chapter_link}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="shrink-0 text-[#F47721] hover:text-[#DF6417]"
                title="Open publisher page"
                aria-label="Open publisher page for this book chapter"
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
            <p className="truncate text-[11px] font-semibold text-ink">{chapter.acceptance_duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CalendarClock size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Publication</p>
            <p className="truncate text-[11px] font-semibold text-ink">{chapter.publication_duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Payment</p>
            <p className="truncate text-[11px] font-semibold text-ink">{chapter.payment_terms}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Users size={13} className="mt-0.5 shrink-0 text-[#F47721]" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Open positions</p>
            <p className="truncate text-[11px] font-semibold text-ink">
              {available.length} of {chapter.total_positions}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          Position-wise cost
        </p>
        <ul className="mt-2 space-y-1.5">
          {(chapter.positions || []).map((position) => (
            <li key={position.id} className="flex items-center justify-between gap-3 text-[12px]">
              <span
                className={
                  position.status === 'available'
                    ? 'font-medium text-ink'
                    : 'text-muted/60 line-through decoration-line/80'
                }
              >
                {displayPositionLabel(position)}
              </span>
              <span className="flex items-center gap-2">
                <span
                  className={
                    position.status === 'available' ? 'font-semibold text-navy-900' : 'text-muted/60'
                  }
                >
                  {formatFee(position.price, settings.currency_symbol)}
                </span>
                {position.status !== 'available' ? (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                      position.status === 'pending'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-[#F5F3EF] text-muted border border-line'
                    }`}
                  >
                    {position.status === 'pending' ? 'On hold' : 'Filled'}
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
            {fullyBooked ? 'Fully booked' : formatFee(chapter.from_price, settings.currency_symbol)}
          </p>
        </div>
        <Link to={`/book-chapters/${chapter.id}`} className="btn btn-primary btn-sm">
          View details
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
