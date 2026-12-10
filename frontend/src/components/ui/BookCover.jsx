import { classNames } from '../../lib/format';

const PALETTES = [
  'from-navy-700 via-navy-800 to-navy-900',
  'from-royal-500 via-royal-700 to-navy-800',
  'from-[#2A1E3D] via-[#1D1926] to-[#101012]',
  'from-[#7B38D6] via-[#4E2583] to-[#171717]',
  'from-[#3B2A55] via-[#2B1E44] to-[#171717]',
];

function paletteFor(text) {
  let hash = 0;
  for (let i = 0; i < String(text).length; i += 1) {
    hash = (hash * 31 + String(text).charCodeAt(i)) % 997;
  }
  return PALETTES[hash % PALETTES.length];
}

export default function BookCover({ title, bookName, className = '', compact = false }) {
  const palette = paletteFor(`${title}${bookName}`);
  const display = (bookName || title || 'Research Volume').trim();

  return (
    <div
      className={classNames(
        'relative isolate flex-none overflow-hidden rounded-r-md rounded-l-sm bg-gradient-to-br text-white shadow-md',
        palette,
        className || 'aspect-[3/4] w-full'
      )}
      aria-hidden="true"
    >
      <div className="absolute inset-y-0 left-0 w-[7%] bg-black/25" />
      <div className="absolute inset-y-0 left-[7%] w-px bg-white/25" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(255,255,255,0.16),transparent_45%)]" />
      <div className="relative flex h-full flex-col justify-between p-[12%] pl-[16%]">
        <div>
          <p className={classNames('font-semibold uppercase tracking-[0.18em] text-[#B8B8B8]', compact ? 'text-[5px]' : 'text-[6px] sm:text-[7px]')}>
            Edited Research Volume
          </p>
          <div className={classNames('mt-[8%] h-px w-8 bg-gold', compact ? 'w-4' : '')} />
        </div>
        <p
          className={classNames(
            'font-display font-medium leading-[1.22] text-white/95',
            compact ? 'line-clamp-4 text-[7px]' : 'line-clamp-5 text-[10px] sm:text-[11px]'
          )}
        >
          {display}
        </p>
        <div>
          <div className={classNames('mb-[6%] h-px w-full bg-white/20', compact && 'mb-1')} />
          <p className={classNames('font-semibold uppercase tracking-[0.16em] text-[#B8B8B8]', compact ? 'text-[4.5px]' : 'text-[5px] sm:text-[6px]')}>
            Peer-reviewed chapter series
          </p>
        </div>
      </div>
    </div>
  );
}
