'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '@/themes/nifty/components/ui-element/Card';
import Link from 'next/link';
import { AgTableGrid, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import { useAuctionCategoryTable } from '@/hooks/auction/category/useAuctionCategoryTable';
import { useTranslations } from 'next-intl';

ensureAgGridSetup();

const AgTablesContent: React.FC = () => {
    const t = useTranslations();
    const ta = useTranslations('auction');
    const {
        page,
        pageSize,
        setPage,
        effectiveSelectedYear,
        setPageSize,
        totalRecords,
        availableYears,
        fromRecord,
        toRecord,
        agTableData,
        columnDefs,
        defaultColDef,
        isListLoading,
        routes,
        totalPages,
        gridRef,
        fitColumns,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        onYearChange,
    } = useAuctionCategoryTable();

    return (
        <>
            <PageHeader
                title={ta('category.title')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: ta('category.title'), active: true },
                ]}
            />

            <Card>
                <div className="card-body">
                    <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <p className="mb-0 text-muted">
                            {t('table.showing')} {fromRecord}-{toRecord} {t('table.to')} {totalRecords}
                        </p>

                        <div className="d-flex align-items-center gap-2">
                            <select
                                className="form-select"
                                value={effectiveSelectedYear}
                                onChange={(e) => onYearChange(e.target.value)}
                            >
                                {availableYears.map((year) => (
                                    <option key={year.year_code} value={year.year_code}>
                                        {year.year}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="form-select"
                                value={String(pageSize)}
                                onChange={(e) => {
                                    setPage(1);
                                    setPageSize(Number(e.target.value));
                                }}
                            >
                                <option value="10">{t('table.pageSize')}: 10</option>
                                <option value="25">{t('table.pageSize')}: 25</option>
                                <option value="50">{t('table.pageSize')}: 50</option>
                                <option value="100">{t('table.pageSize')}: 100</option>
                            </select>

                            <Link className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} href={routes.create}>
                                {ta('category.createBtn')}
                            </Link>
                        </div>
                    </div>

                    <AgTableGrid
                        gridRef={gridRef}
                        rowData={agTableData}
                        columnDefs={columnDefs}
                        defaultColDef={defaultColDef}
                        isLoading={isListLoading}
                        className="ag-theme-quartz auction-config-grid"
                        gridProps={{
                            onGridReady: fitColumns,
                            onFirstDataRendered: fitColumns,
                            pagination: false,
                            suppressCellFocus: false,
                            enableCellTextSelection: true,
                            animateRows: true,
                            suppressPaginationPanel: true,
                            loading: false,
                            suppressNoRowsOverlay: true,
                        }}
                    />

                    <nav className="mt-4" aria-label={ta('category.tableNavigation')}>
                        <ul className="pagination mb-0 justify-content-end">
                            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={onBtnPrev} disabled={page === 1 || isListLoading}>
                                    {t('common.previous')}
                                </button>
                            </li>

                            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                                <li key={pageNumber} className={`page-item ${page === pageNumber ? 'active' : ''}`}>
                                    <button className="page-link" onClick={() => onBtnGoToPage(pageNumber)} disabled={isListLoading}>
                                        {pageNumber}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={onBtnNext} disabled={page === totalPages || isListLoading}>
                                    {t('common.next')}
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            </Card>
        </>
    );
};

const AuctionCategoryTable: React.FC = () => {
    return <AgTablesContent />;
};

export default AuctionCategoryTable;
