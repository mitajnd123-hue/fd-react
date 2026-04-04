import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColDef, ValueFormatterParams, ValueGetterParams } from 'ag-grid-community';
import { PerformanceKpis } from './interface/mePerformanceReviewsInterface';
import { useMePerformance } from '@/hooks/me-performance/useMePerformance';
import { useAgTableController } from '@/themes/nifty/components/common/ag-grid';
import { columns } from '@/themes/nifty/components/view/me/performance/kpis/columns';

export const usePerformanceKpisTable = () => {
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
  } = useAgTableController<PerformanceKpis>({
    initialPageSize: 100,
    minTotalPages: 1,
    totalRecords: totalRecordsForController,
  });

  const { data, isLoading: dataLoading, error: dataError } = useMePerformance(
    currentPage,
    pageSize,
    undefined,
    undefined
  );

  const agTableData = useMemo(() => {
    return data?.employees || [];
  }, [data?.employees]);

  const totalRecords = data?.totalCount || 0;
  useEffect(() => {
    setTotalRecordsForController(totalRecords);
  }, [totalRecords]);

  const hasRecords = totalRecords > 0;
  const showNoRecordsMessage = !dataLoading && !dataError && agTableData.length === 0;
  const emptyStateMessage = data?.message || 'No KPI records found.';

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

  const columnDefs = useMemo<ColDef<PerformanceKpis>[]>(() => {
    return (columns as ColDef<PerformanceKpis>[]).map((col) => {
      if (col.field === 'id') {
        return {
          ...col,
          width: 80,
          minWidth: 70,
          maxWidth: 90,
          suppressSizeToFit: true,
          valueGetter: (params: ValueGetterParams<PerformanceKpis>) => {
            if (params.node && params.node.rowIndex !== null) {
              return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
            }
            return null;
          },
          sortable: false,
          filter: false,
        };
      }

      if (col.field === 'weightage') {
        return {
          ...col,
          width: 150,
          minWidth: 120,
          maxWidth: 150,
          suppressSizeToFit: true,
          valueFormatter: (params: ValueFormatterParams<PerformanceKpis>) => {
            if (params.value === null || params.value === undefined || params.value === '') {
              return '';
            }
            return `${String(params.value)}`;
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
    emptyStateMessage,
    dataLoading,
    dataError,
    showNoRecordsMessage,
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
 