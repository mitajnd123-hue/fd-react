'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../../ui-element/Card';
import Button from '../../../ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { useTranslations } from 'next-intl';
import { columns, EmployeeListUser } from './columns';
import { useEmployee } from '@/hooks/employee/interface/employeeInterface';
import { useEmployeeEditStore } from '@/stores/useEmployeeEditStore';

// @ts-ignore - Side-effect CSS import is valid at runtime in Next.js.
import "ag-grid-community/styles/ag-grid.css";
// @ts-ignore - Side-effect CSS import is valid at runtime in Next.js.
import "ag-grid-community/styles/ag-theme-quartz.css";

ModuleRegistry.registerModules([AllCommunityModule]);

const EmployeeListTablesContent: React.FC = () => {
    const t = useTranslations();
    const router = useRouter();
    const setSelectedEmployeeId = useEmployeeEditStore((s) => s.setSelectedEmployeeId);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(100);
    const [sortField, setSortField] = useState<string | undefined>();
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
    const [filters, setFilters] = useState<Record<string, string>>({});

    const { data, isLoading, error } = useEmployee(
        currentPage,
        pageSize,
        sortField,
        sortOrder,
        filters
    );

    const allData = data?.employees || [];
    const totalRecords = data?.totalCount || 0;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const hasData = allData.length > 0;

    const gridRef = useRef<AgGridReact<EmployeeListUser>>(null);
    const numberFormatter = useMemo(() => new Intl.NumberFormat('en-US'), []);
    const csvDateStamp = useMemo(() => new Date().toISOString().slice(0, 10), []);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const onBtnExport = useCallback(() => {
        if (gridRef.current?.api) {
            gridRef.current.api.exportDataAsCsv({
                fileName: `employees_list_${csvDateStamp}.csv`,
            });
        }
    }, [csvDateStamp]);

    const onBtnCreate = useCallback(() => {
        router.push('/org/employee-create');
    }, [router]);

    const handlePageSizeChange = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(1);
    };

    const onSortChanged = useCallback(() => {
        const sortedColumn = gridRef.current?.api
            .getColumnState()
            .find((column) => column.sort);

        if (!sortedColumn || sortedColumn.colId === 'id' || sortedColumn.colId === 'actions') {
            setSortField(undefined);
            setSortOrder(undefined);
            return;
        }

        setSortField(sortedColumn.colId);
        setSortOrder(sortedColumn.sort === 'desc' ? 'desc' : 'asc');
        setCurrentPage(1);
    }, []);

    const onFilterChanged = useCallback(() => {
        const filterModel = gridRef.current?.api.getFilterModel() as Record<string, { filter?: string | number }> | undefined;

        if (!filterModel) {
            setFilters({});
            return;
        }

        const nextFilters = Object.entries(filterModel).reduce<Record<string, string>>((accumulator, [key, value]) => {
            if (key === 'id' || key === 'actions') {
                return accumulator;
            }

            const filterValue = value?.filter;

            if (filterValue !== undefined && filterValue !== null && String(filterValue).trim() !== '') {
                accumulator[key] = String(filterValue);
            }

            return accumulator;
        }, {});

        setFilters(nextFilters);
        setCurrentPage(1);
    }, []);

    const onBtnPrev = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const onBtnNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const onBtnGoToPage = (page: number) => {
        setCurrentPage(page);
    };

    const columnDefs = useMemo(() => {
        return columns.map((column) => {
            if (column.key === 'id') {
                return {
                    field: 'id',
                    headerName: column.label,
                    width: 60,
                    sortable: false,
                    filter: false,
                    valueGetter: (params: { node?: { rowIndex: number | null } }) => {
                        if (params.node && params.node.rowIndex !== null) {
                            return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
                        }

                        return null;
                    },
                };
            }

            if (column.key === 'work_email') {
                return {
                    field: 'work_email',
                    headerName: column.label,
                    flex: 2,
                    minWidth: 200,
                    cellRenderer: (params: { value?: string }) => (
                        <a href={`mailto:${params.value}`} className="text-primary text-decoration-none">
                            {params.value}
                        </a>
                    ),
                };
            }

            if (column.key === 'fullName') {
                return {
                    field: 'fullName',
                    headerName: column.label,
                    flex: 2,
                    minWidth: 200,
                };
            }

            if (column.key === 'reports_to') {
                return {
                    field: 'reports_to',
                    headerName: column.label,
                    flex: 1,
                    minWidth: 150,
                };
            }

            if (column.key === 'actions') {
                return {
                    field: 'actions',
                    headerName: column.label,
                    width: 120,
                    sortable: false,
                    filter: false,
                    cellRenderer: (params: { data?: EmployeeListUser }) => (
                        <Button
                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 mt-1"
                            onClick={() => { setSelectedEmployeeId(params.data?.id ?? null); router.push('/org/employee-edit'); }}
                            title={t('table.edit') || 'Edit'}
                        >
                            <i className="pli-note-2 icon-xs"></i>
                            <span className="d-none d-md-inline">{t('table.edit') || 'Edit'}</span>
                        </Button>
                    ),
                };
            }

            return {
                field: column.key,
                headerName: column.label,
                width: Number.parseInt(column.width, 10),
            };
        });
    }, [currentPage, pageSize, router, t]);

    const defaultColDef = useMemo(() => ({
        resizable: true,
        sortable: true,
        filter: true,
        floatingFilter: true,
        filterParams: {
            debounceMs: 500,
        },
    }), []);

    return (
        <>
            <PageHeader
                title={t('table.employeeList') || 'Employee List'}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('table.employeeList') || 'Employee List', active: true },
                ]}
            />

            <Card>
                <div className="card-body">
                    {error && (
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {(error as Error)?.message || 'Failed to load data'}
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
                                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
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
                                    className="btn-primary btn-sm d-flex align-items-center gap-1"
                                    onClick={onBtnCreate}
                                    title="Create Employee"
                                >
                                    <i className="ti-plus icon-lg"></i>
                                    <span className="d-none d-md-inline">Create Employee</span>
                                </Button>
                                <Button
                                    className="btn-success btn-sm d-flex align-items-center gap-1"
                                    onClick={onBtnExport}
                                    title={t('table.export')}
                                >
                                    <i className="pli-file-csv icon-lg"></i>
                                    <span className="d-none d-md-inline">{t('table.export')}</span>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div
                        style={{ height: 600, width: '100%', position: 'relative' }}
                        className="ag-theme-quartz"
                    >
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
                            ref={gridRef}
                            theme="legacy"
                            rowData={allData}
                            columnDefs={columnDefs as never[]}
                            defaultColDef={defaultColDef}
                            pagination={false}
                            suppressCellFocus={false}
                            rowSelection={{
                                mode: 'multiRow',
                                checkboxes: true,
                                headerCheckbox: true,
                            }}
                            enableCellTextSelection={true}
                            animateRows={true}
                            suppressPaginationPanel={true}
                            loading={false}
                            suppressNoRowsOverlay={true}
                            onSortChanged={onSortChanged}
                            onFilterChanged={onFilterChanged}
                        />
                    </div>

                    <nav className="mt-5" aria-label="Table navigation">
                        <div className="d-flex justify-content-between align-items-center">
                            <p className="text-muted mb-0">
                                {t('table.totalRecords')}:
                                <strong className="ms-1">
                                    {numberFormatter.format(totalRecords)}
                                </strong>
                                <span className="ms-3">
                                    {t('table.showing')}:
                                    <strong className="ms-1">
                                        {numberFormatter.format((currentPage - 1) * pageSize + 1)}
                                    </strong>
                                    {' '}{t('table.to')}{' '}
                                    <strong>
                                        {numberFormatter.format(Math.min(currentPage * pageSize, totalRecords))}
                                    </strong>
                                </span>
                            </p>

                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={onBtnPrev}
                                        disabled={currentPage === 1 || isLoading}
                                    >
                                        {t('table.previous')}
                                    </button>
                                </li>

                                {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                                    let start = Math.max(1, currentPage - 2);
                                    const end = Math.min(totalPages, start + 4);

                                    if (end - start < 4) {
                                        start = Math.max(1, end - 4);
                                    }

                                    return Array.from({ length: end - start + 1 }, (_, pageIndex) => start + pageIndex);
                                })[0]?.map((page) => (
                                    <li
                                        key={page}
                                        className={`page-item ${currentPage === page ? 'active' : ''}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => onBtnGoToPage(page)}
                                            disabled={isLoading}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}

                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={onBtnNext}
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

export default function EmployeeListTables() {
    return <EmployeeListTablesContent />;
}
