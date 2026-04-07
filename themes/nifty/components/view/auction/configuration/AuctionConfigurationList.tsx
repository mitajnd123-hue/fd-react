'use client';

import React from 'react';
import type { ColDef } from 'ag-grid-community';
import { useTranslations } from 'next-intl';

import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import { AgTableErrorAlert, AgTableGrid, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import { useAuctionConfigurationListTable } from '@/hooks/auction/configuration/useAuctionConfigurationListTable';

ensureAgGridSetup();

const AuctionConfigurationList: React.FC = () => {
  const t = useTranslations();
  const ta = useTranslations('auction');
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
        title={ta('configuration.title')}
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: ta('configuration.title'), active: true },
        ]}
      />

      <Card>
        <div className="card-body">
          <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <p className="mb-0 text-muted">
                {t('table.showing')} {fromRecord}-{toRecord} {t('table.to')} {totalCount}
            </p>

            <div className="d-flex align-items-center gap-2">
              <select
                className="form-select"
                value={String(pageSize)}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
              >
                  <option value="10">{t('table.pageSize')}: 10</option>
                  <option value="25">{t('table.pageSize')}: 25</option>
                  <option value="50">{t('table.pageSize')}: 50</option>
              </select>
            </div>
          </div>

          <AgTableErrorAlert error={error} fallbackMessage={ta('configuration.failedLoadData')} />

          <AgTableGrid
            rowData={agTableData}
            columnDefs={columnDefs as ColDef[]}
            defaultColDef={defaultColDef}
            isLoading={isLoading}
            className="ag-theme-quartz auction-config-grid"
            gridProps={{
              pagination: false,
              suppressCellFocus: false,
              enableCellTextSelection: true,
              animateRows: true,
              suppressPaginationPanel: true,
              loading: false,
              suppressNoRowsOverlay: false,
              overlayNoRowsTemplate: "<span class='ag-overlay-no-rows-center'>" + ta('configuration.noActiveConfigFound') + "</span>",
            }}
          />

          <nav className="mt-4" aria-label={ta('configuration.tableNavigation')}>
            <ul className="pagination mb-0 justify-content-end">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={onPrev}
                  disabled={page === 1 || isLoading}
                >
                  {t('common.previous')}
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
                  {t('common.next')}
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
