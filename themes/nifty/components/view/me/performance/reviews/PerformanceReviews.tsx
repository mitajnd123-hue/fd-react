'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { useTranslations } from 'next-intl';
import { columns } from './columns';
import { useMePerformanceReviews } from '@/hooks/me-performance/useMePerformanceReviews';
import { useCurrentUser } from '@/stores/useUserStore';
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
    const currentUser = useCurrentUser();

    const jobTitle = useMemo(() => {
        const employee = currentUser?.employee as any;
        //const primaryJobTitle = employee?.employee_id;
        const primaryJobTitle = employee?.emp_number;
        return String(primaryJobTitle || '').trim();
    }, [currentUser]);

    const filters = useMemo<Record<string, string>>(() => {
        const requestFilters: Record<string, string> = {};
        if (jobTitle) {
            requestFilters.job_title = jobTitle;
        }
        return requestFilters;
    }, [jobTitle]);

    const { data, isLoading: dataLoading, error: dataError } = useMePerformanceReviews(
        currentPage,
        pageSize,
        undefined,
        undefined,
        filters
    );
    const allData = data?.reviews || [];
    const totalRecords = data?.totalCount || 0;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const hasRecords = totalRecords > 0;

    const agTableData = useMemo(() => {
        return allData;
    }, [allData]);

    const gridRef = useRef<any>(null);

    const fitColumnsToWidth = useCallback(() => {
        if (gridRef.current?.api) {
            gridRef.current.api.sizeColumnsToFit();
        }
    }, []);

    useEffect(() => {
        window.addEventListener('resize', fitColumnsToWidth);
        return () => {
            window.removeEventListener('resize', fitColumnsToWidth);
        };
    }, [fitColumnsToWidth]);

    const numberFormatter = new Intl.NumberFormat('en-US');
    const reviewMonthFormatter = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric'
    });
    const csvDateStamp = new Date().toISOString().slice(0, 10);

    const resetFilters = useCallback(() => {
        if (gridRef.current?.api) {
            gridRef.current.api.setFilterModel(null);
        }
    }, []);

    const onBtnExport = useCallback(() => {
        if (gridRef.current?.api) {
            const columnKeys = (gridRef.current.api.getAllGridColumns?.() || [])
                .map((column: any) => column.getColId())
                .filter((colId: string) => colId !== 'actions');

            gridRef.current.api.exportDataAsCsv({
                fileName: `performance_my_reviews_${csvDateStamp}.csv`,
                columnKeys,
                processCellCallback: (params: any) => {
                    if (params.column?.getColId?.() === 'review_date') {
                        const rawValue = String(params.value ?? '').trim();
                        if (!rawValue) {
                            return '';
                        }

                        let dateValue: Date | null = null;

                        // Support dd/mm/yyyy explicitly (example: 01/02/2026 -> February 2026).
                        const ddMmYyyy = rawValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
                        if (ddMmYyyy) {
                            const day = Number(ddMmYyyy[1]);
                            const month = Number(ddMmYyyy[2]);
                            const year = Number(ddMmYyyy[3]);
                            dateValue = new Date(year, month - 1, day);
                        }

                        if (!dateValue) {
                            // Support YYYY-MM by assuming the first day of the month.
                            const normalized = /^\d{4}-\d{2}$/.test(rawValue) ? `${rawValue}-01` : rawValue;
                            const parsed = new Date(normalized);
                            if (!Number.isNaN(parsed.getTime())) {
                                dateValue = parsed;
                            }
                        }

                        if (!dateValue || Number.isNaN(dateValue.getTime())) {
                            return rawValue;
                        }

                        return reviewMonthFormatter.format(dateValue);
                    }

                    return params.value ?? '';
                }
            });
        }
    }, [csvDateStamp, reviewMonthFormatter]);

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

    const columnDefs = useMemo(() => columns.map(col => {
        if (col.field === 'id') {
            return {
                ...col,
                width: 80,
                minWidth: 70,
                maxWidth: 90,
                suppressSizeToFit: true,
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

        if (col.field === 'overall_score') {
            return {
                ...col,
                width: 150,
                minWidth: 120,
                maxWidth: 150,
                suppressSizeToFit: true,
                cellRenderer: (params: any) => {
                    const status = String(params?.data?.status ?? '').trim().toUpperCase();

                    if (status !== 'PUBLISHED') {
                        return <span className="badge bg-warning text-white">Under Review</span>;
                    }

                    const value = Number(params?.value);
                    if (!Number.isFinite(value)) {
                        return <span className="badge bg-warning text-white">Pending</span>;
                    }

                    const badgeClass = value >= 5
                        ? 'bg-success text-white'
                        : value >= 2
                            ? 'bg-warning text-white'
                            : 'bg-danger text-white';

                    return <span className={`badge ${badgeClass}`}>{value.toFixed(2)}</span>;
                },
                valueFormatter: (params: any) => {
                    if (params.value === null || params.value === undefined || params.value === '') {
                        return 'Pending';
                    }
                    const value = Number(params.value);
                    return Number.isFinite(value) ? value.toFixed(2) : 'Pending';
                },
                comparator: (valueA: any, valueB: any) => {
                    const a = Number(valueA);
                    const b = Number(valueB);
                    const aValid = Number.isFinite(a);
                    const bValid = Number.isFinite(b);

                    if (!aValid && !bValid) {
                        return 0;
                    }
                    if (!aValid) {
                        return 1;
                    }
                    if (!bValid) {
                        return -1;
                    }

                    return a - b;
                }
            };
        }

        if (col.field === 'actions') {
            return {
                ...col,
                width: 120,
                minWidth: 110,
                maxWidth: 130,
                suppressSizeToFit: true,
                sortable: false,
                filter: false,
                cellRenderer: (params: any) => {
                    const status = String(params?.data?.status ?? '').trim().toUpperCase();
                    const reviewId = params?.data?.review_id ?? params?.data?.id ?? '';
                    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
                    const href = `${basePath}/me/performance/reviews/views/${encodeURIComponent(String(reviewId))}`;
                    const isPublished = status === 'PUBLISHED';

                    if (isPublished) {
                        return (
                            <a href={href} className="btn btn-primary btn-sm mb-1">View</a>
                        );
                    }

                    return (
                        <a href="#" className="btn btn-primary btn-sm disabled mb-1" aria-disabled="true" onClick={(event) => event.preventDefault()}>View</a>
                    );
                }
            };
        }
        return col;
    }), [currentPage, pageSize]);

    const defaultColDef = useMemo(() => ({
        resizable: true,
        sortable: true,
        filter: !dataError,
        floatingFilter: !dataError,
        filterParams: {
            debounceMs: 500
        }
    }), [dataError]);

    return (
        <>
            <PageHeader
                title={'My Performance Reviews'}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), url: '/me/performance/reviews' },
                    { label: t('followBack.me.performance'), url: '/me/performance/reviews' },
                    { label: 'My Performance Reviews', url: '/me/performance/reviews' },
                ]}
            />

            <Card>
                <div className="card-body">

                    <>
                        <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                <label className="mb-0">{t('table.pageSize')}:</label>
                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: 'auto' }}
                                    value={pageSize}
                                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                                    disabled={dataError ? true : false}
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
                                    disabled={dataLoading || !!dataError || !hasRecords}
                                >
                                    <i className="pli-file-csv icon-lg"></i>
                                    <span className="d-none d-md-inline">{t('table.export')}</span>
                                </Button>
                                <Button
                                    className="btn-danger btn-sm d-flex align-items-center"
                                    onClick={resetFilters}
                                    title={t('table.resetFilters')}
                                    disabled={dataLoading || !!dataError || !hasRecords}
                                >
                                    <i className="ti-reload icon-lg"></i>
                                </Button>
                            </div>
                        </div>
                        </div>

                        {/* ==== TABLE AREA ==== */}
                        <div style={{ height: 600, width: '100%', position: 'relative' }}
                            className="ag-theme-quartz">
                            {(dataLoading || dataError) && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        background: 'rgba(255,255,255,0.6)',
                                        zIndex: 10,
                                        pointerEvents: 'none'
                                    }}
                                >
                                    {dataError ? (
                                        <div style={{ color: '#dc3545', fontWeight: 500, textAlign: 'center' }}>
                                            {dataError?.message || 'Failed to load data'}
                                        </div>
                                    ) : (
                                        <BallSpinLoading />
                                    )}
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
                                    enableCellTextSelection={true}
                                    animateRows={true}
                                    suppressPaginationPanel={true}
                                    loading={false}
                                    suppressNoRowsOverlay={true}
                                    onGridReady={fitColumnsToWidth}
                                    onFirstDataRendered={fitColumnsToWidth}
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
                                        {hasRecords && (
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
                                        )}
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
                                                disabled={currentPage >= totalPages || dataLoading || !hasRecords}
                                            >
                                                {t('table.next')}
                                            </button>
                                        </li>
                                    </ul>

                                </div>
                            </nav>
                        </>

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