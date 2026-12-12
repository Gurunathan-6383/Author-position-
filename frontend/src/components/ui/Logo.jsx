import { Link } from 'react-router-dom';
import { classNames } from '../../lib/format';

export default function Logo({ className = '', compact = false }) {
  return (
    <Link to="/" className={classNames('inline-flex items-center', className)} aria-label="AuthorPosition home">
      <img
        src="/authorposition-logo.png"
        alt="AuthorPosition"
        className={classNames('block h-11 w-auto object-contain', compact && 'h-9')}
        loading="eager"
        decoding="async"
      />
    </Link>
  );
}
