import '../styles/pagination.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  page = 1,
  pageSize = 10,
  totalItems = 0,
  onPageChange,
  disabled = false,
}) {
  const totalPages = Math.ceil(Math.max(0, totalItems) / pageSize);
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <nav className="pagination-bar" aria-label="Pagination">
      <span className="pagination-summary" aria-live="polite">
        Showing {start}–{end} of {totalItems}
      </span>
      <div className="pagination-actions">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Go to previous page"
        >
          <ChevronLeft size={15} /> Previous
        </button>
        <span className="pagination-current" aria-current="page">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          aria-label="Go to next page"
        >
          Next <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
