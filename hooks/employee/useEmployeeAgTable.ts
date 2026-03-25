import React, { useCallback, useMemo } from 'react';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';

import { useEmployee } from '@/hooks/employee/useEmployee';
import {
  createDefaultColDef,
  useAgTableController,
} from '@/themes/nifty/components/common/ag-grid';
import { columns, type EmployeeAgTableUser } from '@/themes/nifty/components/view/org/employee-ag/columns';

export const useEmployeeAgTable = () => {
  const {
    currentPage,
    pageSize,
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
  } = useAgTableController<EmployeeAgTableUser>({
    initialPageSize: 100,
  });

  const { data, isLoading: dataLoading, error: dataError } = useEmployee(currentPage, pageSize);
  const agTableData = data?.employees || [];
  const totalRecords = data?.totalCount || 0;
  const effectiveTotalPages = Math.ceil(totalRecords / pageSize);

  const onBtnExport = useCallback(() => {
    exportCsv({
      fileName: `employees_ag_${csvDateStamp}.csv`,
    });
  }, [csvDateStamp, exportCsv]);

  const columnDefs = useMemo<ColDef<EmployeeAgTableUser>[]>(() => {
    return (columns as ColDef<EmployeeAgTableUser>[]).map((col) => {
      if (col.field === 'id') {
        return {
          ...col,
          valueGetter: (params: ValueGetterParams<EmployeeAgTableUser>) => {
            if (params.node && params.node.rowIndex !== null) {
              return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
            }
            return null;
          },
          sortable: false,
          filter: false,
        };
      }
      if (col.field === 'work_email') {
        return {
          ...col,
          cellRenderer: (params: ICellRendererParams<EmployeeAgTableUser>) =>
            React.createElement(
              'a',
              { href: `mailto:${params.value}`, className: 'text-primary text-decoration-none' },
              params.value
            ),
        };
      }
      return col;
    });
  }, [currentPage, pageSize]);

  const defaultColDef = useMemo(() => createDefaultColDef(), []);

  return {
    currentPage,
    pageSize,
    gridRef,
    numberFormatter,
    totalRecords,
    effectiveTotalPages,
    agTableData,
    columnDefs,
    defaultColDef,
    dataLoading,
    dataError,
    onBtnExport,
    resetFilters,
    onFilterChanged,
    onFilterModified,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
  };
};
