'use client';

import React, { useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
    AgTableGrid,
    AgTablePagination,
    AgTableToolbar,
    ensureAgGridSetup,
    useAgTableController,
} from '@/themes/nifty/components/common/ag-grid';
import { columns } from './columns';
import type { Loan } from './columns';

ensureAgGridSetup();

interface LoanTableProps {
    loans: Loan[];
    loading: boolean;
    // Changes to this value reset the table back to page 1 (used when the sub-tab changes)
    resetKey?: string;
    // Used as the CSV file name prefix when exporting
    tabTitle?: string;
    // Optional slot rendered on the right side of the toolbar (e.g. "New Request Loan" button)
    newLoanSlot?: React.ReactNode;
    // Called when the View button is clicked in the Action column
    onView?: (loan: Loan) => void;
}

export default function LoanTable({ loans, loading, resetKey, tabTitle, newLoanSlot, onView }: LoanTableProps) {
    const t = useTranslations();

    const {
        currentPage,
        pageSize,
        totalPages,
        gridRef,
        numberFormatter,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
        resetFilters,
        exportCsv,
        setCurrentPage,
    } = useAgTableController<Loan>({
        initialPageSize: 10,
        totalRecords: loans.length,
        minTotalPages: 0,
    });

    // Reset to page 1 whenever sub-tab changes
    useEffect(() => {
        setCurrentPage(1);
    }, [resetKey, setCurrentPage]);

    const paginatedRows = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return loans.slice(start, start + pageSize);
    }, [loans, currentPage, pageSize]);

    const columnDefs = useMemo(() => columns(t), [t]);

    const hasRows = loans.length > 0;

    const handleExport = () => {
        exportCsv({
            fileName: `${tabTitle || 'loans'}_${new Date().toISOString().slice(0, 10)}.csv`,
        });
    };

    return (
        <div>
            <AgTableToolbar
                pageSize={pageSize}
                pageSizeLabel={t('table.pageSize')}
                onPageSizeChange={handlePageSizeChange}
                controlsDisabled={loading || !hasRows}
                onExport={hasRows ? handleExport : undefined}
                exportLabel={t('table.export')}
                exportDisabled={loading || !hasRows}
                onResetFilters={resetFilters}
                resetFiltersLabel={t('table.resetFilters')}
                resetDisabled={loading || !hasRows}
                rightSlot={newLoanSlot}
            />

            <AgTableGrid<Loan>
                gridRef={gridRef}
                rowData={paginatedRows}
                columnDefs={columnDefs}
                isLoading={loading}
                height={500}
                defaultColDef={{
                    resizable: true,
                    sortable: true,
                    filter: true,
                    floatingFilter: true,
                    filterParams: { debounceMs: 500 },
                }}
                gridProps={{
                    pagination: false,
                    suppressCellFocus: false,
                    animateRows: true,
                    suppressPaginationPanel: true,
                    enableCellTextSelection: true,
                    suppressNoRowsOverlay: true,
                    loading: false,
                    context: { onView },
                }}
            />

            {!loading && !hasRows && (
                <p className="text-body-emphasis text-center mt-3 mb-0 small">
                    {t('ewf.noLoans')}
                </p>
            )}

            <AgTablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalRecords={loans.length}
                pageSize={pageSize}
                isLoading={loading}
                numberFormatter={numberFormatter}
                labels={{
                    totalRecords: t('table.totalRecords'),
                    showing: t('table.showing'),
                    to: t('table.to'),
                    previous: t('table.previous'),
                    next: t('table.next'),
                }}
                onPrev={onBtnPrev}
                onNext={onBtnNext}
                onGoToPage={onBtnGoToPage}
            />
        </div>
    );
}
