'use client';

import React, { useState, useMemo, useCallback, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../../ui-element/Card';
import Button from '../../../ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { useTranslations } from 'next-intl';
import { columns, EmployeeAgTableUser } from './columns';
import { useEmployee } from '@/hooks/employee/useEmployee';
import QueryProvider from '@/app/providers/QueryProvider';

// AG Grid Styles
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

// Register AG-Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

const AgTablesContent: React.FC = () => {
    const t = useTranslations();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(100);

    const { data, isLoading: dataLoading, error: dataError } = useEmployee(currentPage, pageSize);
    const allData = data?.employees || [];
    const totalRecords = data?.totalCount || 0;
    const totalPages = Math.ceil(totalRecords / pageSize);

    const agTableData = useMemo(() => {
        return allData;
    }, [allData]);

    const gridRef = useRef<any>(null);

    const numberFormatter = new Intl.NumberFormat('en-US');
    const csvDateStamp = new Date().toISOString().slice(0, 10);

    const resetFilters = useCallback(() => {
        if (gridRef.current?.api) {
            gridRef.current.api.setFilterModel(null);
        }
    }, []);

    const onBtnExport = useCallback(() => {
        if (gridRef.current?.api) {
            gridRef.current.api.exportDataAsCsv({
                fileName: `employees_ag_${csvDateStamp}.csv`,
            });
        }
    }, [csvDateStamp]);

    const onFilterChanged = useCallback(() => {
        // Handle filter changes
    }, []);

    const onFilterModified = useCallback(() => {
        // Handle filter modifications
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

    const handlePageSizeChange = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(1); // Reset to first page when page size changes
    };

    // const ActionRenderer = (params: any) => {
    //     return (
    //         <div className="d-flex gap-2 align-items-center h-100">
    //             <Button className="btn-icon btn-sm btn-info" onClick={() => console.log('Edit', params.data)}>
    //                 <i className="pli-pen-5"></i>
    //             </Button>

    //         </div>
    //     );
    // };

    const columnDefs = useMemo(() => columns.map(col => {
        if (col.field === 'id') {
            return {
                ...col,
                valueGetter: (params: any) => {
                    if (params.node && params.node.rowIndex !== null) {
                        return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
                    }
                    return null;
                },
                sortable: false,
                filter: false
            };
        }
        if (col.field === 'work_email') {
            return {
                ...col,
                cellRenderer: (params: any) => (
                    <a href={`mailto:${params.value}`} className="text-primary text-decoration-none">
                        {params.value}
                    </a>
                )
            };
        }
        return col;
    }), [currentPage, pageSize]);

    const defaultColDef = useMemo(() => ({
        resizable: true,
        sortable: true,
        filter: true,
        floatingFilter: true,
        filterParams: {
            debounceMs: 500
        }
    }), []);

    return (
        <>
            <PageHeader
                title={t('table.employeeListAgTable')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('table.employeeListAgTable'), active: true }
                ]}
            />

            <Card>
                <div className="card-body">

                    {dataError && (
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {dataError?.message || 'Failed to load data'}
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
                                    className="btn-success btn-sm d-flex align-items-center gap-1"
                                    onClick={onBtnExport}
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

                    {/* ==== TABLE AREA ==== */}
                    <div
                        style={{ height: 600, width: '100%', position: 'relative' }}
                        className="ag-theme-quartz"
                    >
                        {dataLoading && (
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    background: 'rgba(255,255,255,0.6)',
                                    zIndex: 10,
                                    pointerEvents: 'none'
                                }}
                            >
                                <BallSpinLoading />
                            </div>
                        )}

                        <AgGridReact
                            ref={gridRef}
                            theme="legacy"
                            rowData={agTableData}
                            columnDefs={columnDefs as any}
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
                            onFilterChanged={onFilterChanged}
                            onFilterModified={onFilterModified}
                        />

                    </div>

                    {/* ==== CUSTOM PAGINATION ==== */}
                    <nav className="mt-5" aria-label="Table navigation">
                        <div className="d-flex justify-content-between align-items-center">

                            {/* LEFT SIDE : Total Records */}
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

                            {/* RIGHT SIDE : Pagination */}
                            <ul className="pagination mb-0">

                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={onBtnPrev}
                                        disabled={currentPage === 1 || dataLoading}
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
                                            onClick={() => onBtnGoToPage(page)}
                                            disabled={dataLoading}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}

                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={onBtnNext}
                                        disabled={currentPage === totalPages || dataLoading}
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

const AgTables: React.FC = () => {
    return (
        <QueryProvider>
            <AgTablesContent />
        </QueryProvider>
    );
};

export default AgTables;