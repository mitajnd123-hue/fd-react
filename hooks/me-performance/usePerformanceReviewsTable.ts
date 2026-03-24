import React, { useCallback, useEffect, useMemo } from 'react';
import type {
  ColDef,
  ICellRendererParams,
  ProcessCellForExportParams,
  ValueFormatterParams,
  ValueGetterParams,
} from 'ag-grid-community';

import { useMePerformanceReviews } from '@/hooks/me-performance/useMePerformanceReviews';
import { useCurrentUser } from '@/stores/useUserStore';
import { useAgTableController } from '@/themes/nifty/components/common/ag-grid';
import { columns, type PerformanceReviews } from '@/themes/nifty/components/view/me/performance/reviews/columns';

export const usePerformanceReviewsTable = () => {
  const currentUser = useCurrentUser();

  const {
    currentPage,
    pageSize,
    totalPages,
    gridRef,
    numberFormatter,
    resetFilters,
    onFilterChanged,
    onFilterModified,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
  } = useAgTableController<PerformanceReviews>({
    initialPageSize: 100,
    minTotalPages: 1,
  });

  const jobTitle = useMemo(() => {
    const employee = currentUser?.employee as { emp_number?: string } | undefined;
    const primaryJobTitle = employee?.emp_number;
    return String(primaryJobTitle || '').trim();
  }, [currentUser]);

  const filters = useMemo<Record<string, string>>(() => {
    const requestFilters: Record<string, string> = {};
    if (jobTitle) {
      requestFilters.job_title = jobTitle;
    }
    return requestFilters;
  }, [jobTitle]);

  const { data, isLoading: dataLoading, error: dataError } = useMePerformanceReviews(
    currentPage,
    pageSize,
    undefined,
    undefined,
    filters
  );

  const agTableData = useMemo(() => {
    return data?.reviews || [];
  }, [data?.reviews]);

  const totalRecords = data?.totalCount || 0;
  const hasRecords = totalRecords > 0;

  const fitColumnsToWidth = useCallback(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.sizeColumnsToFit();
    }
  }, [gridRef]);

  useEffect(() => {
    window.addEventListener('resize', fitColumnsToWidth);
    return () => {
      window.removeEventListener('resize', fitColumnsToWidth);
    };
  }, [fitColumnsToWidth]);

  const reviewMonthFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  const columnDefs = useMemo<ColDef<PerformanceReviews>[]>(() => {
    return (columns as ColDef<PerformanceReviews>[]).map((col) => {
      if (col.field === 'id') {
        return {
          ...col,
          width: 80,
          minWidth: 70,
          maxWidth: 90,
          suppressSizeToFit: true,
          valueGetter: (params: ValueGetterParams<PerformanceReviews>) => {
            if (params.node && params.node.rowIndex !== null) {
              return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
            }
            return null;
          },
          sortable: false,
          filter: false,
        };
      }

      if (col.field === 'overall_score') {
        return {
          ...col,
          width: 150,
          minWidth: 120,
          maxWidth: 150,
          suppressSizeToFit: true,
          cellRenderer: (params: ICellRendererParams<PerformanceReviews>) => {
            const status = String(params.data?.status ?? '').trim().toUpperCase();

            if (status !== 'PUBLISHED') {
              return React.createElement('span', { className: 'badge bg-warning text-white' }, 'Under Review');
            }

            const value = Number(params.value);
            if (!Number.isFinite(value)) {
              return React.createElement('span', { className: 'badge bg-warning text-white' }, 'Pending');
            }

            const badgeClass = value >= 5
              ? 'bg-success text-white'
              : value >= 2
                ? 'bg-warning text-white'
                : 'bg-danger text-white';

            return React.createElement('span', { className: `badge ${badgeClass}` }, value.toFixed(2));
          },
          valueFormatter: (params: ValueFormatterParams<PerformanceReviews>) => {
            if (params.value === null || params.value === undefined || params.value === '') {
              return 'Pending';
            }
            const value = Number(params.value);
            return Number.isFinite(value) ? value.toFixed(2) : 'Pending';
          },
          comparator: (valueA: unknown, valueB: unknown) => {
            const a = Number(valueA);
            const b = Number(valueB);
            const aValid = Number.isFinite(a);
            const bValid = Number.isFinite(b);

            if (!aValid && !bValid) {
              return 0;
            }
            if (!aValid) {
              return 1;
            }
            if (!bValid) {
              return -1;
            }

            return a - b;
          },
        };
      }

      if (col.field === 'actions') {
        return {
          ...col,
          width: 120,
          minWidth: 110,
          maxWidth: 130,
          suppressSizeToFit: true,
          sortable: false,
          filter: false,
          cellRenderer: (params: ICellRendererParams<PerformanceReviews>) => {
            const status = String(params.data?.status ?? '').trim().toUpperCase();
            const reviewId = params.data?.review_id ?? params.data?.id ?? '';
            const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
            const href = `${basePath}/me/performance/reviews/views/${encodeURIComponent(String(reviewId))}`;
            const isPublished = status === 'PUBLISHED';

            if (isPublished) {
              return React.createElement('a', { href, className: 'btn btn-primary btn-sm mb-1' }, 'View');
            }

            return React.createElement(
              'a',
              {
                href: '#',
                className: 'btn btn-primary btn-sm disabled mb-1',
                'aria-disabled': true,
                onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
              },
              'View'
            );
          },
        };
      }

      return col;
    });
  }, [currentPage, pageSize]);

  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: !dataError,
      floatingFilter: !dataError,
      filterParams: {
        debounceMs: 500,
      },
    }),
    [dataError]
  );

  return {
    currentPage,
    pageSize,
    totalPages,
    gridRef,
    numberFormatter,
    agTableData,
    columnDefs,
    defaultColDef,
    totalRecords,
    hasRecords,
    dataLoading,
    dataError,
    // onBtnExport,
    resetFilters,
    onFilterChanged,
    onFilterModified,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
    fitColumnsToWidth,
  };
};
