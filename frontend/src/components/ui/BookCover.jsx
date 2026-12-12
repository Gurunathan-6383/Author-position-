import { classNames } from '../../lib/format';

const PALETTES = [
  'from-[#F47721] via-[#E56A1A] to-[#C45412]',
  'from-[#2F2D2A] via-[#3D3A37] to-[#242321]',
  'from-[#F89A5A] via-[#F47721] to-[#D96518]',
  'from-[#4A4744] via-[#353331] to-[#242321]',
  'from-[#FBE4D2] via-[#F7C9A8] to-[#F0A96D]',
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
  const light = palette.includes('#FBE4D2');

  return (
    <div
      className={classNames(
        'relative isolate flex-none overflow-hidden rounded-r-md rounded-l-sm bg-gradient-to-br shadow-md ring-1 ring-black/5',
        palette,
        className || 'aspect-[3/4] w-full'
      )}
      aria-hidden="true"
    >
      <div className={classNames('absolute inset-y-0 left-0 w-[7%]', light ? 'bg-black/10' : 'bg-black/20')} />
      <div className={classNames('absolute inset-y-0 left-[7%] w-px', light ? 'bg-black/10' : 'bg-white/25')} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(255,255,255,0.22),transparent_45%)]" />
      <div className="relative flex h-full flex-col justify-between p-[12%] pl-[16%]">
        <div>
          <p className={classNames('font-semibold uppercase tracking-[0.18em]', light ? 'text-navy-700/70' : 'text-white/70', compact ? 'text-[5px]' : 'text-[6px] sm:text-[7px]')}>
            Edited Research Volume
          </p>
          <div className={classNames('mt-[8%] h-px w-8', light ? 'bg-[#F47721]' : 'bg-white/70', compact ? 'w-4' : '')} />
        </div>
        <p
          className={classNames(
            'font-display font-medium leading-[1.22]',
            light ? 'text-navy-900' : 'text-white/95',
            compact ? 'line-clamp-4 text-[7px]' : 'line-clamp-5 text-[10px] sm:text-[11px]'
          )}
        >
          {display}
        </p>
        <div>
          <div className={classNames('mb-[6%] h-px w-full', light ? 'bg-navy-900/15' : 'bg-white/20', compact && 'mb-1')} />
          <p className={classNames('font-semibold uppercase tracking-[0.16em]', light ? 'text-navy-700/60' : 'text-white/65', compact ? 'text-[4.5px]' : 'text-[5px] sm:text-[6px]')}>
            Peer-reviewed chapter series
          </p>
        </div>
      </div>
    </div>
  );
}
