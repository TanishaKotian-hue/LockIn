import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

function getPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

/**
 * Pagination controls with ellipsis for large page counts.
 */
export function Pagination({
  page,
  currentPage,
  totalPages = 1,
  onPageChange,
  totalItems,
  className = '',
}) {
  const activePage = page ?? currentPage ?? 1;

  if (totalPages <= 1) return null;

  const pages = getPageNumbers(activePage, totalPages);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 pt-2 ${className}`}
    >
      <p className="text-xs text-text-muted">
        Page <span className="font-medium text-text">{activePage}</span> of{' '}
        <span className="font-medium text-text">{totalPages}</span>
        {typeof totalItems === 'number' && (
          <span> ({totalItems} total)</span>
        )}
      </p>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange?.(activePage - 1)}
          disabled={activePage <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {pages.map((item, idx) =>
          item === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-xs text-text-muted select-none"
            >
              ...
            </span>
          ) : (
            <Button
              key={item}
              variant={item === activePage ? 'primary' : 'ghost'}
              size="xs"
              onClick={() => onPageChange?.(item)}
              aria-current={item === activePage ? 'page' : undefined}
            >
              {item}
            </Button>
          )
        )}

        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange?.(activePage + 1)}
          disabled={activePage >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </nav>
    </div>
  );
}

export default Pagination;
