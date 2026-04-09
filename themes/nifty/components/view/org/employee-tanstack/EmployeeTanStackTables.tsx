'use client';

import React, { useState, useMemo } from 'react';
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
import Card from '../../../ui-element/Card';
import Button from '../../../ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { useTranslations } from 'next-intl';
import { getColumns } from './columns';
import { useEmployee } from '@/hooks/employee/interface/employeeInterface';
import QueryProvider from '@/app/providers/QueryProvider';

// Import TanStack Table CSS
import '@/public/nifty/assets/css/agtables/tanstack-tables.css';

const EmployeeTanStackTablesContent: React.FC = () => {
    const t = useTranslations();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const numberFormatter = new Intl.NumberFormat('en-US');
    const csvDateStamp = new Date().toISOString().slice(0, 10);

    // Pagination state
    const [{ pageIndex, pageSize }, setPagination] = useState({
        pageIndex: 0,
        pageSize: 100,
    });

    // Prepare server-side params from TanStack state
    const sortField = sorting.length > 0 ? sorting[0].id : undefined;
    const sortOrder = sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : undefined;

    // Map column filters to backend field names
    const filters = useMemo(() => {
        const filterMap: Record<string, string> = {};
        columnFilters.forEach(f => {
            filterMap[f.id] = f.value as string;
        });
        return filterMap;
    }, [columnFilters]);

    const { data, isLoading, error } = useEmployee(
        pageIndex + 1,
        pageSize,
        sortField,
        sortOrder,
        filters
    );
    const allData = data?.employees || [];
    const totalRecords = data?.totalCount || 0;
    const pageCount = Math.ceil(totalRecords / pageSize);

    const tableColumns = useMemo(() => getColumns(t).map(col => {
        if ('accessorKey' in col && col.accessorKey === 'id') {
            return {
                ...col,
                cell: (info: any) => (pageIndex * pageSize) + info.row.index + 1,
                enableSorting: false,
                enableColumnFilter: false,
            };
        }
        if ('accessorKey' in col && col.accessorKey === 'work_email') {
            return {
                ...col,
                cell: (info: any) => (
                    <a href={`mailto:${info.getValue()}`} className="text-primary text-decoration-none">
                        {info.getValue()}
                    </a>
                )
            };
        }
        return col;
    }), [pageIndex, pageSize]);

    const table = useReactTable({
        data: allData,
        columns: tableColumns,
        state: {
            sorting,
            columnFilters,
            rowSelection,
            pagination: { pageIndex, pageSize },
        },
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        pageCount: pageCount,
    });

    const resetFilters = () => {
        setColumnFilters([]);
        setSorting([]);
        setRowSelection({});
        setPagination({ pageIndex: 0, pageSize: 100 });
    };

    const exportToCSV = () => {
        // Get all visible columns except selection and id (if it's just a row number)
        const columnsToExport = table.getVisibleFlatColumns().filter(col =>
            col.id !== 'id' && col.id !== 'selection' && col.id !== 'actions'
        );

        // Headers
        const headers = columnsToExport.map(col => {
            // Try to get header title, fallback to ID
            const header = col.columnDef.header;
            return typeof header === 'string' ? `"${header}"` : `"${col.id}"`;
        }).join(',');

        // Data rows
        const rows = table.getRowModel().rows.map(row => {
            return columnsToExport.map(col => {
                const value = row.getValue(col.id);
                // Handle null/undefined and escape double quotes
                const escapedValue = value !== undefined && value !== null
                    ? String(value).replace(/"/g, '""')
                    : '';
                return `"${escapedValue}"`;
            }).join(',');
        });

        const csvContent = [headers, ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `employees_tanstack_${csvDateStamp}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatNumber = (num: number) => {
        return numberFormatter.format(num);
    };

    return (
        <>
            <PageHeader
                title={t('table.employeeListTanStackTable') || 'Employee List (TanStack)'}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('table.employeeListTanStackTable') || 'Employee List (TanStack)', active: true }
                ]}
            />

            <Card>
                <div className="card-body">
                    {error && (
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {(error as Error)?.message || 'Failed to fetch data'}
                        </div>
                    )}

                    <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                <label className="mb-0">{t('table.pageSize')}:</label>
                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: 'auto' }}
                                    value={table.getState().pagination.pageSize}
                                    onChange={(e) => {
                                        table.setPageSize(Number(e.target.value));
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
                            <div className="d-flex align-items-center gap-2">
                                <Button
                                    className="btn-success btn-sm d-flex align-items-center gap-1"
                                    onClick={exportToCSV}
                                    title={t('table.export')}
                                >
                                    <i className="pli-file-csv icon-lg"></i>
                                    <span className="d-none d-md-inline">{t('table.export')}</span>
                                </Button>
                                <Button
                                    className="btn-danger btn-sm d-flex align-items-center"
                                    onClick={resetFilters}
                                    title={t('table.resetFilters')}
                                >
                                    <i className="ti-reload icon-lg"></i>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* TABLE AREA */}
                    <div style={{ position: 'relative', minHeight: '400px' }}>
                        {isLoading && (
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

                        <div className="tanstack-table-wrapper overflow-auto" style={{ maxHeight: '600px' }}>
                            <table className="table table-striped table-hover tanstack-table">
                                <thead className="sticky-top bg-white" style={{ zIndex: 1 }}>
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
                                                            {header.column.getCanFilter() ? (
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
                                    {table.getRowModel().rows.length > 0 ? (
                                        table.getRowModel().rows.map((row) => (
                                            <tr key={row.id}>
                                                {row.getVisibleCells().map((cell) => (
                                                    <td key={cell.id}>
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={table.getVisibleFlatColumns().length} className="text-center py-5">
                                                <div className="text-muted">
                                                    <i className="ti-info-alt icon-3x mb-3 d-block"></i>
                                                    {isLoading ? t('common.loading') : t('table.noDataFound') || 'No records found matching your search'}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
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
                                        {formatNumber(totalRecords === 0 ? 0 : pageIndex * pageSize + 1)}
                                    </strong>
                                    {' '}{t('table.to')}{' '}
                                    <strong>
                                        {formatNumber(Math.min((pageIndex + 1) * pageSize, totalRecords))}
                                    </strong>
                                </span>
                            </p>

                            <ul className="pagination mb-0">
                                <li className={`page-item ${!table.getCanPreviousPage() ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => table.previousPage()}
                                        disabled={!table.getCanPreviousPage() || isLoading}
                                    >
                                        {t('table.previous')}
                                    </button>
                                </li>

                                {Array.from({ length: table.getPageCount() }, (_, i) => i + 1)
                                    .filter(page => {
                                        const current = table.getState().pagination.pageIndex + 1;
                                        return page === 1 || page === table.getPageCount() || Math.abs(page - current) <= 2;
                                    })
                                    .map((page, index, array) => (
                                        <React.Fragment key={page}>
                                            {index > 0 && array[index - 1] !== page - 1 && (
                                                <li className="page-item disabled"><span className="page-link">...</span></li>
                                            )}
                                            <li className={`page-item ${table.getState().pagination.pageIndex + 1 === page ? 'active' : ''}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => table.setPageIndex(page - 1)}
                                                    disabled={isLoading}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        </React.Fragment>
                                    ))}

                                <li className={`page-item ${!table.getCanNextPage() ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => table.nextPage()}
                                        disabled={!table.getCanNextPage() || isLoading}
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

const EmployeeTanStackTables: React.FC = () => {
    return (
        <QueryProvider>
            <EmployeeTanStackTablesContent />
        </QueryProvider>
    );
};

export default EmployeeTanStackTables;
