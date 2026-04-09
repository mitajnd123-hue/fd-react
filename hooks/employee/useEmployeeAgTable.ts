import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';
import { useTranslations } from 'next-intl';

import { useEmployee } from '@/hooks/employee/interface/employeeInterface';
import {
  createDefaultColDef,
  useAgTableController,
} from '@/themes/nifty/components/common/ag-grid';
// import { getColumns, type EmployeeAgTableUser } from '@/themes/nifty/components/view/org/employee-ag/columns';
import { getColumns } from '@/themes/nifty/components/view/org/employee-ag/columns';
import type { EmployeeAgTableUser } from '@/hooks/employee/interface/employeeInterface';

export const useEmployeeAgTable = () => {
  
  const [totalRecordsForController, setTotalRecordsForController] = useState(0);
  const t = useTranslations();
  const {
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
  } = useAgTableController<EmployeeAgTableUser>({
    initialPageSize: 100,
    minTotalPages: 1,
    totalRecords: totalRecordsForController,
  });

  const { data, isLoading: dataLoading, error: dataError } = useEmployee(currentPage, pageSize);
  const agTableData = data?.employees || [];
  const totalRecords = data?.totalCount || 0;
  const effectiveTotalPages = totalPages;

  useEffect(() => {
    setTotalRecordsForController(totalRecords);
  }, [totalRecords]);

  const onBtnExport = useCallback(() => {
    exportCsv({
      fileName: `employees_ag_${csvDateStamp}.csv`,
    });
  }, [csvDateStamp, exportCsv]);

  const columnDefs = useMemo<ColDef<EmployeeAgTableUser>[]>(() => {
    return getColumns(t).map((col) => {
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
  }, [currentPage, pageSize, t]);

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
 