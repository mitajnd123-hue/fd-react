import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';

import { useAuctionConfiguration } from '@/hooks/auction/configuration/useAuctionConfiguration';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { useAgTableController } from '@/themes/nifty/components/common/ag-grid';
import { columns } from '@/themes/nifty/components/view/auction/configuration/columns';

const renderNumber = (value: number | null) => (value === null ? '-' : value);

export const useAuctionConfigurationListTable = () => {
  const router = useRouter();
  const { setContext } = useAuctionConfigurationStore();
  const [totalRecordsForController, setTotalRecordsForController] = useState(0);

  const {
    currentPage,
    pageSize,
    totalPages,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    handlePageSizeChange,
  } = useAgTableController({
    initialPageSize: 10,
    minTotalPages: 1,
    totalRecords: totalRecordsForController,
  });

  const { list, totalCount, isLoading, error } = useAuctionConfiguration(currentPage, pageSize);

  useEffect(() => {
    setTotalRecordsForController(totalCount);
  }, [totalCount]);

  const agTableData = useMemo(() => list, [list]);

  const fromRecord = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const toRecord = Math.min(currentPage * pageSize, totalCount);

  const goToEdit = useCallback(
    (id: number) => {
      setContext({ auctionId: id });
      router.push('/auction/config/edit');
    },
    [router, setContext]
  );

  const columnDefs = useMemo<ColDef[]>(
    () =>
      (columns as ColDef[]).map((col) => {
        if (col.field === 'id') {
          return {
            ...col,
            valueGetter: (params: ValueGetterParams) => {
              if (params.node && params.node.rowIndex !== null) {
                return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
              }
              return null;
            },
          };
        }

        if (
          col.field === 'point_per_team' ||
          col.field === 'min_bid' ||
          col.field === 'bid_increase_by' ||
          col.field === 'max_player_per_team' ||
          col.field === 'min_player_per_team' ||
          col.field === 'min_female_player_per_team' ||
          col.field === 'min_male_player_per_team'
        ) {
          return {
            ...col,
            valueGetter: (params: ValueGetterParams) => renderNumber(params.data?.[col.field as keyof typeof params.data] as number | null),
          };
        }

        if (col.field === 'current_status') {
          return {
            ...col,
            valueGetter: (params: ValueGetterParams) => params.data?.current_status || '-',
          };
        }

        if (col.field === 'action') {
          return {
            ...col,
            cellRenderer: (params: ICellRendererParams) => {
              const id = Number(params?.data?.id || 0);
              return React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-sm btn-outline-primary',
                  onClick: () => goToEdit(id),
                  disabled: !id,
                },
                'Edit'
              );
            },
          };
        }

        return col;
      }),
    [currentPage, goToEdit, pageSize]
  );

  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: false,
      floatingFilter: false,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      minWidth: 80,
    }),
    []
  );

  return {
    page: currentPage,
    setPage: onBtnGoToPage,
    pageSize,
    totalCount,
    totalPages,
    fromRecord,
    toRecord,
    agTableData,
    columnDefs,
    defaultColDef,
    isLoading,
    error,
    onPrev: onBtnPrev,
    onNext: onBtnNext,
    onPageSizeChange: handlePageSizeChange,
  };
};
