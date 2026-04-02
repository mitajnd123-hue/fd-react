import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';
import { useTranslations } from 'next-intl';

import { useAuctionCategory } from '@/hooks/auction/category/useAuctionCategory';
import type { AgTableGridRef } from '@/themes/nifty/components/common/ag-grid';
import { getColumns } from '@/themes/nifty/components/view/auction/category/columns';

export const useAuctionCategoryTable = () => {
  const router = useRouter();
  const t = useTranslations();
  const ta = useTranslations('auction');

  const {
    page,
    pageSize,
    setPage,
    setPageSize,
    effectiveSelectedYear,
    setSelectedYear,
    list,
    totalCount,
    years,
    isListLoading,
    routes,
    setCategoryContextById,
  } = useAuctionCategory({ mode: 'list' });

  const agTableData = useMemo(() => list, [list]);
  const totalRecords = totalCount;
  const availableYears = years;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const gridRef = useRef<AgTableGridRef | null>(null);

  const fitColumns = useCallback(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.sizeColumnsToFit();
    }
  }, [gridRef]);

  useEffect(() => {
    window.addEventListener('resize', fitColumns);
    return () => window.removeEventListener('resize', fitColumns);
  }, [fitColumns]);

  const onBtnPrev = useCallback(() => {
    if (page > 1) {
      setPage(page - 1);
    }
  }, [page, setPage]);

  const onBtnNext = useCallback(() => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  }, [page, setPage, totalPages]);

  const onBtnGoToPage = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, [setPage]);

  const actionRenderer = useCallback((params: ICellRendererParams) => {
    const row = params?.data as { id?: number } | undefined;

    const handleViewClick = () => {
      const id = Number(row?.id || 0);
      if (!id) return;
      setCategoryContextById(id);
      router.push(routes.view);
    };

    const handleUpdateClick = () => {
      const id = Number(row?.id || 0);
      if (!id) return;
      setCategoryContextById(id);
      router.push(routes.update);
    };

    return React.createElement(
      'div',
      { className: 'd-flex align-items-center h-100' },
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-sm btn-outline-info rounded-1 px-2 py-1 me-2',
          title: t('common.edit'),
          onClick: handleViewClick,
        },
        React.createElement('i', { className: 'pli-eye me-1' }),
        t('common.view')
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-sm btn-outline-primary rounded-1 px-2 py-1',
          title: t('common.edit'),
          onClick: handleUpdateClick,
        },
        React.createElement('i', { className: 'pli-pen-5 me-1' }),
        t('common.edit')
      )
    );
  }, [router, routes.update, routes.view, setCategoryContextById, t]);

  const fromRecord = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;
  const toRecord = Math.min(page * pageSize, totalRecords);

  const onYearChange = useCallback((yearCode: string) => {
    setSelectedYear(yearCode);
    setPage(1);
  }, [setPage, setSelectedYear]);

  const columnDefs = useMemo<ColDef[]>(
    () => {
      return (getColumns(ta) as ColDef[]).map((col) => {
        const base: ColDef = { ...col };
        if (col.field === 'id') {
          return {
            ...base,
            valueGetter: (params: ValueGetterParams) => {
              if (params.node && params.node.rowIndex !== null) {
                return (page - 1) * pageSize + params.node.rowIndex + 1;
              }
              return null;
            },
            sortable: false,
            filter: false,
          };
        }

        if (col.field === 'action') {
          return { ...base, cellRenderer: actionRenderer };
        }

        if (col.field === 'max_player') {
          return {
            ...base,
            valueGetter: (params: ValueGetterParams) => params.data?.max_player ?? '-',
          };
        }

        return base;
      });
    },
    [actionRenderer, page, pageSize, ta]
  );

  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: false,
      floatingFilter: false,
    }),
    []
  );

  return {
    page,
    pageSize,
    setPage,
    setPageSize,
    effectiveSelectedYear,
    availableYears,
    agTableData,
    totalRecords,
    totalPages,
    fromRecord,
    toRecord,
    isListLoading,
    routes,
    gridRef,
    fitColumns,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    onYearChange,
    columnDefs,
    defaultColDef,
  };
};
