import { useMemo, useRef, useState, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, CsvExportParams } from 'ag-grid-community';

interface UseAgTableControllerOptions {
  initialPage?: number;
  initialPageSize: number;
  totalRecords?: number;
  minTotalPages?: 0 | 1;
  locale?: string;
  resetPageOnPageSizeChange?: boolean;
}

export const useAgTableController = <TData>({
  initialPage = 1,
  initialPageSize,
  totalRecords = 0,
  minTotalPages = 0,
  locale = 'en-US',
  resetPageOnPageSizeChange = true,
}: UseAgTableControllerOptions) => {
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);

  const gridRef = useRef<AgGridReact<TData> | null>(null);
  const numberFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const csvDateStamp = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const totalPages = useMemo(() => {
    const computed = Math.ceil(totalRecords / pageSize);
    return Math.max(minTotalPages, computed);
  }, [minTotalPages, pageSize, totalRecords]);

  const resetFilters = useCallback(() => {
    gridRef.current?.api?.setFilterModel(null);
  }, []);

  const exportCsv = useCallback((params: CsvExportParams) => {
    gridRef.current?.api?.exportDataAsCsv(params);
  }, []);

  const onFilterChanged = useCallback(() => {
    // Reserved for table-level side effects.
  }, []);

  const onFilterModified = useCallback(() => {
    // Reserved for table-level side effects.
  }, []);

  const onBtnPrev = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const onBtnNext = useCallback(() => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  const onBtnGoToPage = useCallback((nextPage: number) => {
    const safePage = Math.min(totalPages, Math.max(1, nextPage));
    setCurrentPage(safePage);
  }, [totalPages]);

  const handlePageSizeChange = useCallback((nextPageSize: number) => {
    if (resetPageOnPageSizeChange) {
      setCurrentPage(1);
    }
    setPageSize(nextPageSize);
  }, [resetPageOnPageSizeChange]);

  const onPrev = onBtnPrev;
  const onNext = onBtnNext;
  const onGoToPage = onBtnGoToPage;
  const onPageSizeChange = handlePageSizeChange;

  return {
    currentPage,
    pageSize,
    totalPages,
    gridRef,
    numberFormatter,
    csvDateStamp,
    resetFilters,
    exportCsv,
    onFilterChanged,
    onFilterModified,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
    onPrev,
    onNext,
    onGoToPage,
    onPageSizeChange,
    setCurrentPage,
    setPageSize,
  };
};

interface CreateDefaultColDefOptions {
  filter?: boolean;
  floatingFilter?: boolean;
  debounceMs?: number;
}

export const createDefaultColDef = ({
  filter = true,
  floatingFilter = true,
  debounceMs = 500,
}: CreateDefaultColDefOptions = {}): ColDef => ({
  resizable: true,
  sortable: true,
  filter,
  floatingFilter,
  filterParams: {
    debounceMs,
  },
});
