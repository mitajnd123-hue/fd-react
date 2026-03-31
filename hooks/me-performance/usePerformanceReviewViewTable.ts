import React, { useCallback, useEffect, useMemo } from 'react';
import type {
  ColDef,
  ICellRendererParams,
  ValueFormatterParams,
  ValueGetterParams,
} from 'ag-grid-community';

import { useMePerformanceReviewDetail } from '@/hooks/me-performance/useMePerformanceReviews';
import { MePerformanceReviewPoint } from '@/hooks/me-performance/interface/mePerformanceReviewsInterface';
import { usePerformanceReviewStore } from '@/stores/usePerformanceReviewStore';
import { useAgTableController } from '@/themes/nifty/components/common/ag-grid';

export const usePerformanceReviewViewTable = (pathname: string) => {
  const context = usePerformanceReviewStore((state) => state.context);
  const initializeContext = usePerformanceReviewStore((state) => state.initializeContext);
  const isInitialized = usePerformanceReviewStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isInitialized) {
      initializeContext();
    }
  }, [isInitialized, initializeContext]);

  const reviewId = useMemo(() => {
    // 1. Prioritize reviewId from store context
    if (context?.reviewId) {
      return Number(context.reviewId);
    }

    // 2. Fallback to URL pathname segments
    const segments = pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1] || '';
    const numericId = Number(lastSegment);
    return Number.isFinite(numericId) ? numericId : 0;
  }, [context?.reviewId, pathname]);

  const { data, isLoading, error } = useMePerformanceReviewDetail(reviewId);

  const allRowData = useMemo(() => data?.points || [], [data?.points]);
  const totalRecords = allRowData.length;

  const {
    currentPage,
    pageSize,
    totalPages,
    gridRef,
    numberFormatter,
    resetFilters,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
    setCurrentPage,
  } = useAgTableController<MePerformanceReviewPoint>({
    initialPageSize: 10,
    totalRecords,
    minTotalPages: 1,
  });

  const overallScore = data?.total_actual_score ?? 0;
  const hasRecords = totalRecords > 0;

  const rowData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return allRowData.slice(start, end);
  }, [allRowData, currentPage, pageSize]);

  const showNoRecordsMessage = !isLoading && !error && rowData.length === 0;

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

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, setCurrentPage, totalPages]);

  useEffect(() => {
    fitColumnsToWidth();
  }, [fitColumnsToWidth, currentPage, pageSize]);

  const onBtnResetFilters = useCallback(() => {
    resetFilters();
    if (gridRef.current?.api) {
      const api = gridRef.current.api;
      api.applyColumnState({ defaultState: { sort: null } });
      api.resetColumnState();

      setTimeout(() => {
        fitColumnsToWidth();
      }, 0);
    }
  }, [fitColumnsToWidth, gridRef, resetFilters]);

  const columnDefs = useMemo<ColDef<MePerformanceReviewPoint>[]>(
    () => [
      {
        headerName: '#',
        field: 'id',
        width: 80,
        minWidth: 70,
        maxWidth: 90,
        suppressSizeToFit: true,
        valueGetter: (params: ValueGetterParams<MePerformanceReviewPoint>) => (params.node?.rowIndex ?? 0) + 1,
        sortable: false,
        filter: false,
      },
      { headerName: 'KPI Name', field: 'kpi_name' },
      { headerName: 'Matrix', field: 'score_description' },
      {
        headerName: 'Score',
        field: 'score',
        width: 110,
        minWidth: 95,
        maxWidth: 130,
        suppressSizeToFit: true,
        cellRenderer: (params: ICellRendererParams<MePerformanceReviewPoint>) =>
          React.createElement('span', { className: 'badge bg-primary text-white' }, params.value ?? '0'),
      },
      {
        headerName: 'Weightage',
        field: 'weightage',
        valueFormatter: (params: ValueFormatterParams<MePerformanceReviewPoint>) => (params.value ? `${params.value}%` : '-'),
      },
      { headerName: 'Final Score', field: 'actual_score' },
      { headerName: 'Remarks', field: 'remarks' },
    ],
    []
  );

  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: !error,
      floatingFilter: !error,
      wrapText: true,
      autoHeight: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      filterParams: {
        debounceMs: 500,
      },
    }),
    [error]
  );

  return {
    reviewId,
    data,
    isLoading,
    error,
    overallScore,
    hasRecords,
    rowData,
    showNoRecordsMessage,
    currentPage,
    pageSize,
    totalPages,
    totalRecords,
    gridRef,
    numberFormatter,
    columnDefs,
    defaultColDef,
    fitColumnsToWidth,
    onBtnResetFilters,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
  };
};
