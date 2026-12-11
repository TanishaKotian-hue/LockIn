import { useState, useCallback, useMemo } from 'react';

/**
 * Manages pagination state and navigation helpers.
 */
export function usePagination({
  initialPage = 1,
  initialLimit = 12,
  total = 0,
} = {}) {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalItems, setTotalItems] = useState(total);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((totalItems || 0) / Math.max(1, limit))),
    [totalItems, limit]
  );

  const canPrev = page > 1;
  const canNext = page < totalPages;

  const goToPage = useCallback(
    (nextPage) => {
      const clamped = Math.min(Math.max(1, Number(nextPage) || 1), totalPages);
      setPage(clamped);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const reset = useCallback(() => {
    setPage(1);
  }, []);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    canPrev,
    canNext,
    setPage: goToPage,
    setLimit,
    setTotalItems,
    nextPage,
    prevPage,
    reset,
  };
}

export default usePagination;
