export function Spinner({ size = 18, className = '' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.22" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[#F47721]">
      <Spinner size={30} />
      <p className="text-sm font-medium text-muted">{label}</p>
    </div>
  );
}

export function InlineLoader({ label = 'Loading…' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner size={16} />
      {label}
    </span>
  );
}

export default Spinner;
