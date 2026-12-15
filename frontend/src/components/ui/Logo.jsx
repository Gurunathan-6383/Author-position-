import { Link } from 'react-router-dom';
import { classNames } from '../../lib/format';

export default function Logo({ className = '', compact = false }) {
  return (
    <Link to="/" className={classNames('inline-flex items-center', className)} aria-label="AuthorPosition home">
      <img
        src="/authorposition-logo.svg"
        alt="S3 PRZ Research and Publications"
        className={classNames('block h-10 w-auto max-w-[180px] object-contain sm:h-11 xl:h-[46px] 2xl:h-[52px]', compact && 'h-9 sm:h-10')}
        loading="eager"
        decoding="async"
      />
    </Link>
  );
}
