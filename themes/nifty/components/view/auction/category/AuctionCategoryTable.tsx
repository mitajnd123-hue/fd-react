'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import { AgTableGrid, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import { useAuctionCategoryTable } from '@/hooks/auction/category/useAuctionCategoryTable';

ensureAgGridSetup();

const AgTablesContent: React.FC = () => {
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
        goCreate,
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
                title="Auction Categories"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'Auction Categories', active: true },
                ]}
            />

            <Card>
                <div className="card-body">
                    <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <p className="mb-0 text-muted">
                            Showing {fromRecord}-{toRecord} of {totalRecords} items.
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
                                <option value="10">Page Size: 10</option>
                                <option value="25">Page Size: 25</option>
                                <option value="50">Page Size: 50</option>
                                <option value="100">Page Size: 100</option>
                            </select>

                            <Button className="btn btn-success" style={{ whiteSpace: 'nowrap' }} type="button" onClick={goCreate}>
                                Create Category
                            </Button>
                        </div>
                    </div>

                    <AgTableGrid
                        gridRef={gridRef}
                        rowData={agTableData}
                        columnDefs={columnDefs}
                        defaultColDef={defaultColDef}
                        isLoading={isListLoading}
                        height={540}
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

                    <nav className="mt-4" aria-label="Table navigation">
                        <ul className="pagination mb-0 justify-content-end">
                            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={onBtnPrev} disabled={page === 1 || isListLoading}>
                                    Previous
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
                                    Next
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
