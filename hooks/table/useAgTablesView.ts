import React, { useMemo } from 'react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';

import { createDefaultColDef, useAgTableController } from '@/themes/nifty/components/common/ag-grid';
import { columns, type AgTableUser } from '@/themes/nifty/components/view/agtables/columns';
import { useAgTables } from './useAgTables';

export const useAgTablesView = () => {
  const totalRecords = 100000;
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
  } = useAgTableController<AgTableUser>({
    initialPageSize: 1000,
    totalRecords,
    minTotalPages: 0,
  });

  const { data: agTableData = [], isLoading: dataLoading, error: dataError } = useAgTables(currentPage, pageSize);

  const columnDefs = useMemo<ColDef<AgTableUser>[]>(() => {
    return (columns as ColDef<AgTableUser>[]).map((col) => {
      if (col.field === 'email') {
        return {
          ...col,
          cellRenderer: (params: ICellRendererParams<AgTableUser>) =>
            React.createElement('a', { href: `mailto:${params.value}`, className: 'text-primary' }, params.value),
        };
      }
      if (col.field === 'website') {
        return {
          ...col,
          cellRenderer: (params: ICellRendererParams<AgTableUser>) =>
            React.createElement(
              'a',
              {
                href: `https://${params.value}`,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'text-info',
              },
              params.value
            ),
        };
      }
      return col;
    });
  }, []);

  const defaultColDef = useMemo(() => createDefaultColDef(), []);

  return {
    currentPage,
    pageSize,
    totalPages,
    gridRef,
    numberFormatter,
    totalRecords,
    agTableData,
    columnDefs,
    defaultColDef,
    dataLoading,
    dataError,
    resetFilters,
    onFilterChanged,
    onFilterModified,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
  };
};
