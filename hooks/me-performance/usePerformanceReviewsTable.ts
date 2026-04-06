import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ColDef,
  ICellRendererParams,
  ValueFormatterParams,
  ValueGetterParams,
} from 'ag-grid-community';

import { useRouter } from 'next/navigation';

import { usePerformanceReviewStore } from '@/stores/usePerformanceReviewStore';
import { useMePerformanceReviews } from '@/hooks/me-performance/useMePerformanceReviews';
import { useCurrentUser } from '@/stores/useUserStore';
import { PerformanceReviews } from './interface/mePerformanceReviewsInterface';
import { useAgTableController } from '@/themes/nifty/components/common/ag-grid';
import { columns } from '@/themes/nifty/components/view/me/performance/reviews/columns';

const ViewActionCell = (params: ICellRendererParams<PerformanceReviews>) => {
  const router = useRouter();
  const setContext = usePerformanceReviewStore((state) => state.setContext);
  const status = String(params.data?.status ?? '').trim().toUpperCase();
  const reviewId = params.data?.review_id ?? params.data?.id ?? '';
  // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const numericReviewId = Number(reviewId);
  const href = `/me/performance/reviews/views`;
  const isPublished = status === 'PUBLISHED';
  const canOpen = isPublished && Number.isFinite(numericReviewId) && numericReviewId > 0;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (canOpen) {
      setContext({ reviewId: numericReviewId });
      router.push(href);
    }
  };

  if (canOpen) {
    return React.createElement(
      'button',
      { className: 'btn btn-primary btn-sm mb-1', onClick: handleClick },
      'View'
    );
  }

  return React.createElement(
    'button',
    {
      className: 'btn btn-primary btn-sm disabled mb-1',
      disabled: true,
      'aria-disabled': 'true',
    },
    'View'
  );
};

export const usePerformanceReviewsTable = () => {
  const currentUser = useCurrentUser();
  const [totalRecordsForController, setTotalRecordsForController] = useState(0);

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
    totalRecords: totalRecordsForController,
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
  useEffect(() => {
    setTotalRecordsForController(totalRecords);
  }, [totalRecords]);

  const hasRecords = totalRecords > 0;
  const showNoRecordsMessage = !dataLoading && !dataError && agTableData.length === 0;
  const emptyStateMessage = data?.message || 'No performance reviews found.';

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
          cellRenderer: ViewActionCell,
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
    showNoRecordsMessage,
    emptyStateMessage,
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

 