'use client';

import React from 'react';
import type { ColDef } from 'ag-grid-community';

import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import { AgTableErrorAlert, AgTableGrid, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import { useAuctionConfigurationListTable } from '@/hooks/auction/configuration/useAuctionConfigurationListTable';

ensureAgGridSetup();

const AuctionConfigurationList: React.FC = () => {
  const {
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
    onPrev,
    onNext,
    onPageSizeChange,
  } = useAuctionConfigurationListTable();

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
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
              >
                <option value="10">Page Size: 10</option>
                <option value="25">Page Size: 25</option>
                <option value="50">Page Size: 50</option>
              </select>
            </div>
          </div>

          <AgTableErrorAlert error={error} fallbackMessage="Failed to load data" />

          <AgTableGrid
            rowData={agTableData}
            columnDefs={columnDefs as ColDef[]}
            defaultColDef={defaultColDef}
            isLoading={isLoading}
            height={600}
            className="ag-theme-quartz auction-config-grid"
            gridProps={{
              pagination: false,
              suppressCellFocus: false,
              enableCellTextSelection: true,
              animateRows: true,
              suppressPaginationPanel: true,
              loading: false,
              suppressNoRowsOverlay: false,
              overlayNoRowsTemplate: "<span class='ag-overlay-no-rows-center'>No active configuration found.</span>",
            }}
          />

          <nav className="mt-4" aria-label="Auction configuration table navigation">
            <ul className="pagination mb-0 justify-content-end">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={onPrev}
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
                  onClick={onNext}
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
