'use client';

import React, { useState } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    flexRender,
    SortingState,
    ColumnFiltersState,
} from '@tanstack/react-table';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../ui-element/Card';
import Button from '../../ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { useTranslations } from 'next-intl';
import { useTanStackTables } from './useTanStackTables';
import { columns } from './columns';
import QueryProvider from '@/app/providers/QueryProvider';

// Import TanStack Table CSS
import '@/public/nifty/assets/css/agtables/tanstack-tables.css';

const TanStackTablesContent: React.FC = () => {
    const t = useTranslations();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [rowSelection, setRowSelection] = useState({});

    const totalRecords = 100000;
    const totalPages = Math.ceil(totalRecords / pageSize);

    // Use React Query hook
    const { data = [], isLoading, isFetching, error } = useTanStackTables(currentPage, pageSize);

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters,
            rowSelection,
        },
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        manualPagination: true,
        pageCount: totalPages,
    });

    const resetFilters = () => {
        setColumnFilters([]);
        setSorting([]);
        setRowSelection({});
    };



    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US').format(num);
    };

    return (
        <>
            <PageHeader
                title={t('tanstack.title')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('tanstack.title'), active: true }
                ]}
            />

            <Card>
                <div className="card-body">
                    {error && (
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {error?.message || 'Failed to fetch data'}
                        </div>
                    )}

                    <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                <label className="mb-0">{t('table.pageSize')}:</label>
                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: 'auto' }}
                                    value={pageSize}
                                    onChange={(e) => {
                                        setPageSize(Number(e.target.value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                    <option value={500}>500</option>
                                    <option value={1000}>1000</option>
                                </select>
                            </div>
                            <Button
                                className="btn-danger btn-sm d-flex align-items-center"
                                onClick={resetFilters}
                                title={t('table.resetFilters')}
                            >
                                <i className="ti-reload icon-lg"></i>
                            </Button>
                        </div>
                    </div>

                    {/* TABLE AREA */}
                    <div style={{ position: 'relative', minHeight: '600px' }}>
                        {(isLoading || isFetching) && (
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    background: 'rgba(255,255,255,0.7)',
                                    zIndex: 100,
                                    pointerEvents: 'none'
                                }}
                            >
                                <div className="text-center">
                                    <BallSpinLoading />
                                    <div className="mt-3 text-primary fw-bold">Loading Data...</div>
                                </div>
                            </div>
                        )}

                        <div className="tanstack-table-wrapper">
                            <table className="table table-striped table-hover tanstack-table">
                                <thead>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <tr key={headerGroup.id}>
                                            {headerGroup.headers.map((header) => (
                                                <th
                                                    key={header.id}
                                                    style={{ width: header.getSize() }}
                                                >
                                                    {header.isPlaceholder ? null : (
                                                        <div>
                                                            <div
                                                                className={
                                                                    header.column.getCanSort()
                                                                        ? 'cursor-pointer select-none d-flex align-items-center gap-1'
                                                                        : ''
                                                                }
                                                                onClick={header.column.getToggleSortingHandler()}
                                                            >
                                                                {flexRender(
                                                                    header.column.columnDef.header,
                                                                    header.getContext()
                                                                )}
                                                                {{
                                                                    asc: ' 🔼',
                                                                    desc: ' 🔽',
                                                                }[header.column.getIsSorted() as string] ?? null}
                                                            </div>
                                                            {header.column.getCanFilter() && header.id !== 'select' ? (
                                                                <div className="mt-1">
                                                                    <input
                                                                        type="text"
                                                                        className="form-control form-control-sm"
                                                                        value={(header.column.getFilterValue() ?? '') as string}
                                                                        onChange={(e) =>
                                                                            header.column.setFilterValue(e.target.value)
                                                                        }
                                                                        placeholder="Filter..."
                                                                    />
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                    )}
                                                </th>
                                            ))}
                                        </tr>
                                    ))}
                                </thead>
                                <tbody>
                                    {table.getRowModel().rows.map((row) => (
                                        <tr key={row.id}>
                                            {row.getVisibleCells().map((cell) => (
                                                <td key={cell.id}>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* CUSTOM PAGINATION */}
                    <nav className="mt-5" aria-label="Table navigation">
                        <div className="d-flex justify-content-between align-items-center">
                            <p className="text-muted mb-0">
                                {t('table.totalRecords')}:
                                <strong className="ms-1">
                                    {formatNumber(totalRecords)}
                                </strong>
                                <span className="ms-3">
                                    {t('table.showing')}:
                                    <strong className="ms-1">
                                        {formatNumber(((currentPage - 1) * pageSize) + 1)}
                                    </strong>
                                    {' '}{t('table.to')}{' '}
                                    <strong>
                                        {formatNumber(Math.min(currentPage * pageSize, totalRecords))}
                                    </strong>
                                </span>
                            </p>

                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1 || isLoading}
                                    >
                                        {t('table.previous')}
                                    </button>
                                </li>

                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let start = Math.max(1, currentPage - 2);
                                    const end = Math.min(totalPages, start + 4);
                                    if (end - start < 4) start = Math.max(1, end - 4);
                                    return Array.from({ length: end - start + 1 }, (_, j) => start + j);
                                })[0]?.map(page => (
                                    <li
                                        key={page}
                                        className={`page-item ${currentPage === page ? 'active' : ''}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(page)}
                                            disabled={isLoading}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}

                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={currentPage === totalPages || isLoading}
                                    >
                                        {t('table.next')}
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </Card>
        </>
    );
};

const TanStackTables: React.FC = () => {
    return (
        <QueryProvider>
            <TanStackTablesContent />
        </QueryProvider>
    );
};

export default TanStackTables;
