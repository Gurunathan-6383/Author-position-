import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onChange, disabled = false }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav className="mt-8 flex items-center justify-between gap-3" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        <ChevronLeft size={15} />
        Previous
      </button>
      <span className="text-xs font-medium text-muted">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= pages}
      >
        Next
        <ChevronRight size={15} />
      </button>
    </nav>
  );
}
