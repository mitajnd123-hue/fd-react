'use client';

import React, { useMemo, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { useRouter } from 'next/navigation';

import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import { useAuctionConfiguration } from '@/hooks/auction/configuration/useAuctionConfiguration';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { columns } from './columns';

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

ModuleRegistry.registerModules([AllCommunityModule]);

const renderNumber = (value: number | null) => (value === null ? '-' : value);

const AuctionConfigurationList: React.FC = () => {
  const router = useRouter();
  const { setContext } = useAuctionConfigurationStore();
  const { page, setPage, pageSize, setPageSize, routes, list, totalCount, isLoading, error } = useAuctionConfiguration(10);

  const agTableData = useMemo(() => list, [list]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const fromRecord = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const toRecord = Math.min(page * pageSize, totalCount);

  const goToEdit = useCallback(
    (id: number) => {
      setContext({ auctionId: id });
      router.push(routes.edit);
    },
    [router, routes.edit, setContext]
  );

  const columnDefs = useMemo(
    () =>
      columns.map((col) => {
        if (col.field === 'id') {
          return {
            ...col,
            valueGetter: (params: any) => {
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
            ...col,
            valueGetter: (params: any) => renderNumber(params.data?.[col.field]),
          };
        }

        if (col.field === 'current_status') {
          return {
            ...col,
            valueGetter: (params: any) => params.data?.current_status || '-',
          };
        }

        if (col.field === 'action') {
          return {
            ...col,
            cellRenderer: (params: any) => {
              const id = Number(params?.data?.id || 0);
              return (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => goToEdit(id)}
                  disabled={!id}
                >
                  Edit
                </button>
              );
            },
          };
        }

        return col;
      }),
    [page, pageSize, goToEdit]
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

  return (
    <>
      <PageHeader
        title="Auction Configuration"
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: 'Auction Configuration', active: true },
        ]}
      />

      <Card>
        <div className="card-body">
          <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <p className="mb-0 text-muted">
              Showing {fromRecord}-{toRecord} of {totalCount} items.
            </p>

            <div className="d-flex align-items-center gap-2">
              <select
                className="form-select"
                value={String(pageSize)}
                onChange={(e) => {
                  setPage(1);
                  setPageSize(Number(e.target.value));
                }}
              >
                <option value="10">Page Size: 10</option>
                <option value="25">Page Size: 25</option>
                <option value="50">Page Size: 50</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error.message}
            </div>
          )}

          <div style={{ height: 600, width: '100%', position: 'relative' }} className="ag-theme-quartz auction-config-grid">
            {isLoading && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  background: 'rgba(255,255,255,0.6)',
                  zIndex: 10,
                  pointerEvents: 'none',
                }}
              >
                <BallSpinLoading />
              </div>
            )}

            <AgGridReact
              theme="legacy"
              rowData={agTableData}
              columnDefs={columnDefs as any}
              defaultColDef={defaultColDef}
              pagination={false}
              suppressCellFocus={false}
              enableCellTextSelection={true}
              animateRows={true}
              suppressPaginationPanel={true}
              loading={false}
              suppressNoRowsOverlay={false}
              overlayNoRowsTemplate="<span class='ag-overlay-no-rows-center'>No active configuration found.</span>"
            />
          </div>

          <nav className="mt-4" aria-label="Auction configuration table navigation">
            <ul className="pagination mb-0 justify-content-end">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page === 1 || isLoading}
                >
                  Previous
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <li key={pageNumber} className={`page-item ${page === pageNumber ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(pageNumber)} disabled={isLoading}>
                    {pageNumber}
                  </button>
                </li>
              ))}

              <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={page === totalPages || isLoading}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </Card>

      <style jsx global>{`
        .auction-config-grid .ag-header-cell-label {
          white-space: normal;
          line-height: 1.15;
        }

        .auction-config-grid .ag-header-cell-text {
          white-space: normal;
          word-break: break-word;
        }
      `}</style>
    </>
  );
};

export default AuctionConfigurationList;
