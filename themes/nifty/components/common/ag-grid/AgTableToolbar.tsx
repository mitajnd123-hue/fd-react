'use client';

import React from 'react';
import Button from '@/themes/nifty/components/ui-element/Button';

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 500, 1000];

interface AgTableToolbarProps {
  pageSize: number;
  pageSizeLabel: string;
  onPageSizeChange: (nextPageSize: number) => void;
  pageSizeOptions?: number[];
  controlsDisabled?: boolean;
  onExport?: () => void;
  exportLabel?: string;
  exportDisabled?: boolean;
  onResetFilters?: () => void;
  resetFiltersLabel?: string;
  resetDisabled?: boolean;
  rightSlot?: React.ReactNode;
}

const AgTableToolbar: React.FC<AgTableToolbarProps> = ({
  pageSize,
  pageSizeLabel,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  controlsDisabled = false,
  onExport,
  exportLabel = 'Export',
  exportDisabled = false,
  onResetFilters,
  resetFiltersLabel = 'Reset filters',
  resetDisabled = false,
  rightSlot,
}) => {
  const canExport = Boolean(onExport);
  const canReset = Boolean(onResetFilters);

  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-2">
          <label className="mb-0">{pageSizeLabel}:</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            disabled={controlsDisabled}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="d-flex align-items-center gap-2">
          {canExport && (
            <Button
              className="btn-success btn-sm d-flex align-items-center gap-1"
              onClick={onExport}
              title={exportLabel}
              disabled={exportDisabled}
            >
              <i className="pli-file-csv icon-lg"></i>
              <span className="d-none d-md-inline">{exportLabel}</span>
            </Button>
          )}

          {canReset && (
            <Button
              className="btn-danger btn-sm d-flex align-items-center"
              onClick={onResetFilters}
              title={resetFiltersLabel}
              disabled={resetDisabled}
            >
              <i className="ti-reload icon-lg"></i>
            </Button>
          )}

          {rightSlot}
        </div>
      </div>
    </div>
  );
};

export default AgTableToolbar;
