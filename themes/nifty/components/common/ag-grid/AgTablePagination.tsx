'use client';

import React, { useMemo } from 'react';

const buildVisiblePages = (currentPage: number, totalPages: number) => {
  const safeTotalPages = Math.max(1, totalPages);
  let start = Math.max(1, currentPage - 2);
  const end = Math.min(safeTotalPages, start + 4);

  if (end - start < 4) {
    start = Math.max(1, end - 4);
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

interface AgTablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  isLoading?: boolean;
  numberFormatter?: Intl.NumberFormat;
  labels: {
    totalRecords: string;
    showing: string;
    to: string;
    previous: string;
    next: string;
  };
  onPrev: () => void;
  onNext: () => void;
  onGoToPage: (page: number) => void;
}

const AgTablePagination: React.FC<AgTablePaginationProps> = ({
  currentPage,
  totalPages,
  totalRecords,
  pageSize,
  isLoading = false,
  numberFormatter = new Intl.NumberFormat('en-US'),
  labels,
  onPrev,
  onNext,
  onGoToPage,
}) => {
  const visiblePages = useMemo(
    () => buildVisiblePages(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const fromRecord = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const toRecord = Math.min(currentPage * pageSize, totalRecords);

  return (
    <nav className="mt-5" aria-label="Table navigation">
      <div className="d-flex justify-content-between align-items-center">
        <p className="text-muted mb-0">
          {labels.totalRecords}:
          <strong className="ms-1">{numberFormatter.format(totalRecords)}</strong>
          <span className="ms-3">
            {labels.showing}:
            <strong className="ms-1">{numberFormatter.format(fromRecord)}</strong>
            {' '}
            {labels.to}
            {' '}
            <strong>{numberFormatter.format(toRecord)}</strong>
          </span>
        </p>

        <ul className="pagination mb-0">
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={onPrev} disabled={currentPage === 1 || isLoading}>
              {labels.previous}
            </button>
          </li>

          {visiblePages.map((page) => (
            <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
              <button className="page-link" onClick={() => onGoToPage(page)} disabled={isLoading}>
                {page}
              </button>
            </li>
          ))}

          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={onNext} disabled={currentPage === totalPages || isLoading}>
              {labels.next}
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default AgTablePagination;
