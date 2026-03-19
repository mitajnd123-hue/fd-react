'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import type { ColDef } from 'ag-grid-community';
import { columns } from './columns';
import type { Loan } from './columns';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

ModuleRegistry.registerModules([AllCommunityModule]);

interface LoanTableProps {
    loans: Loan[];
    loading: boolean;
    gridRef: React.MutableRefObject<AgGridReact<Loan> | null>;
    t: (key: string) => string;
    resetKey?: string;
}

export default function LoanTable({ loans, loading, gridRef, t, resetKey }: LoanTableProps) {
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);

    useEffect(() => {
        setCurrentPage(1);
    }, [resetKey]);

    const state = useMemo(() => {
        const totalRecords = loans.length;
        const totalPages = Math.ceil(totalRecords / pageSize);
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalRecords);
        const paginatedRows = loans.slice(startIndex, endIndex);

        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, startPage + 4);
        const visiblePages = Array.from(
            { length: Math.max(0, endPage - startPage + 1) },
            (_, index) => startPage + index,
        );

        return {
            totalRecords,
            totalPages,
            startIndex,
            endIndex,
            paginatedRows,
            visiblePages,
        };
    }, [loans, pageSize, currentPage]);

    const goPrev = () => {
        setCurrentPage((prev) => (prev > 1 ? prev - 1 : prev));
    };

    const goNext = () => {
        setCurrentPage((prev) => (prev < state.totalPages ? prev + 1 : prev));
    };

    const goToPage = (page: number) => {
        setCurrentPage(page);
    };

    const changePageSize = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(1);
    };

    const columnDefs = useMemo(() => columns(), []);

    const defaultColDef = useMemo<ColDef<Loan>>(
        () => ({
            resizable: true,
            sortable: true,
            filter: true,
            floatingFilter: true,
            filterParams: { debounceMs: 500 },
        }),
        []
    );

    return (
        <div>
            <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <label className="mb-0 fw-semibold">{t('table.pageSize')}:</label>
                    <select
                        className="form-select form-select-sm"
                        style={{ width: 84 }}
                        value={pageSize}
                        onChange={(e) => changePageSize(Number(e.target.value))}
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
            </div>

            <div className="ag-theme-quartz border rounded-3 overflow-hidden" style={{ height: 500, width: '100%' }}>
                <AgGridReact
                    ref={gridRef}
                    theme="legacy"
                    rowData={state.paginatedRows}
                    columnDefs={columnDefs}
                    defaultColDef={defaultColDef}
                    pagination={false}
                    suppressCellFocus={false}
                    animateRows={true}
                    loading={loading}
                    enableCellTextSelection={true}
                />
            </div>
            {!loading && loans.length === 0 && (
                <p className="text-body-emphasis text-center mt-3 mb-0 small">{t('ewf.noLoans')}</p>
            )}

            {loans.length > 0 && state.totalPages > 1 && (
                <nav className="mt-4" aria-label="Table navigation">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <p className="text-body-emphasis mb-0 small">
                            {t('ewf.total')} {t('table.records')}: <strong>{state.totalRecords}</strong>
                            <span className="ms-3">
                                {t('table.showing')}: <strong>{state.startIndex + 1}</strong> {t('table.to')} <strong>{state.endIndex}</strong>
                            </span>
                        </p>

                        <ul className="pagination mb-0">
                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                <button
                                    className="page-link"
                                    onClick={goPrev}
                                    disabled={currentPage === 1 || loading}
                                >
                                    {t('table.previous')}
                                </button>
                            </li>

                            {state.visiblePages.map((page) => (
                                <li
                                    key={page}
                                    className={`page-item ${currentPage === page ? 'active' : ''}`}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() => goToPage(page)}
                                        disabled={loading}
                                    >
                                        {page}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${currentPage === state.totalPages ? 'disabled' : ''}`}>
                                <button
                                    className="page-link"
                                    onClick={goNext}
                                    disabled={currentPage === state.totalPages || loading}
                                >
                                    {t('table.next')}
                                </button>
                            </li>
                        </ul>
                    </div>
                </nav>
            )}
        </div>
    );
}
