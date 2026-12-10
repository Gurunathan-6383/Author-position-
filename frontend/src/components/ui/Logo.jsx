import { Link } from 'react-router-dom';
import { classNames } from '../../lib/format';

export default function Logo({ light = false, className = '', compact = false }) {
  return (
    <Link to="/" className={classNames('group inline-flex items-center gap-2.5', className)} aria-label="AuthorPosition home">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy shadow-sm ring-1 ring-white/10">
        <svg viewBox="0 0 64 64" className="h-10 w-10" aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#171717" />
          <path d="M16 18.5c0-1.4 1.1-2.5 2.5-2.5H31v31H18.5A2.5 2.5 0 0 1 16 44.5v-26Z" fill="#A66BFF" />
          <path d="M48 18.5c0-1.4-1.1-2.5-2.5-2.5H33v31h12.5a2.5 2.5 0 0 0 2.5-2.5v-26Z" fill="#FFFFFF" opacity=".95" />
          <path d="M33 16v31" stroke="#FFF21A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="44" cy="44" r="9" fill="#FFF21A" />
          <path d="m40.5 44 2.4 2.4 4.6-4.8" stroke="#171717" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={classNames(
              'font-display text-[21px] font-semibold tracking-[-0.01em]',
              light ? 'text-white' : 'text-white'
            )}
          >
            Author<span className="text-royal" style={light ? { color: '#CBA8FF' } : undefined}>Position</span>
          </span>
          <span
            className={classNames(
              'mt-1 text-[9px] font-bold uppercase tracking-[0.22em]',
              light ? 'text-[#B8B8B8]' : 'text-muted'
            )}
          >
            Research Services
          </span>
        </span>
      )}
    </Link>
  );
}
