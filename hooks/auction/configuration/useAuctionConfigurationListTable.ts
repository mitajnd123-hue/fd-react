import React, { useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';
import { useTranslations } from 'next-intl';

import { useAuctionConfiguration } from '@/hooks/auction/configuration/useAuctionConfiguration';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { getColumns } from '@/themes/nifty/components/view/auction/configuration/columns';
import { consumeAuctionGuardAlert } from '@/hooks/auction/auctionHookUtils';
import { notification_alert } from '@/utils/notifications';

// ==================== HELPER FUNCTIONS ====================
const renderNumber = (value: number | null) => (value === null ? '-' : value);

export const useAuctionConfigurationListTable = () => {
  const router = useRouter();
  const t = useTranslations();
  const ta = useTranslations('auction');
  const { setContext } = useAuctionConfigurationStore();

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    list,
    totalCount,
    isLoading,
    error,
    routes,
  } = useAuctionConfiguration();

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const agTableData = useMemo(() => list, [list]);

  useEffect(() => {
    const pendingAlert = consumeAuctionGuardAlert();
    if (pendingAlert) notification_alert('warning', pendingAlert);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fromRecord = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const toRecord = Math.min(page * pageSize, totalCount);

  const goToEdit = useCallback(
    (id: number) => {
      setContext({ auctionId: id });
      router.push(routes.edit);
    },
    [router, setContext, routes.edit]
  );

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
            ...base,
            valueGetter: (params: ValueGetterParams) => renderNumber(params.data?.[col.field as keyof typeof params.data] as number | null),
          };
        }

        if (col.field === 'current_status') {
          return {
            ...base,
            valueGetter: (params: ValueGetterParams) => params.data?.current_status || '-',
          };
        }

        if (col.field === 'action') {
          return {
            ...base,
            cellRenderer: (params: ICellRendererParams) => {
              const id = Number(params?.data?.id || 0);
              return React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-sm btn-outline-primary rounded-1 px-2 py-1 mb-1',
                  onClick: () => goToEdit(id),
                  disabled: !id,
                },
                React.createElement('i', { className: 'pli-pen-5 me-1' }),
                t('common.edit')
              );
            },
          };
        }

        return base;
      });
    },
    [goToEdit, page, pageSize, t, ta]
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
    page,
    setPage,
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
    onPrev: () => {
      if (page > 1) {
        setPage(page - 1);
      }
    },
    onNext: () => {
      if (page < totalPages) {
        setPage(page + 1);
      }
    },
    onPageSizeChange: (nextPageSize: number) => {
      setPage(1);
      setPageSize(nextPageSize);
    },
  };
};
