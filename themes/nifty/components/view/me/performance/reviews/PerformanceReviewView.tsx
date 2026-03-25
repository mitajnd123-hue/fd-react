'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import QueryProvider from '@/app/providers/QueryProvider';
import { useMePerformanceReviewDetail } from '@/hooks/useMePerformanceReviews';
import PerformanceTabs from '@/themes/nifty/components/view/me/performance/common/PerformanceTabs';
import { usePerformanceReviewStore } from '@/stores/usePerformanceReviewStore';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

ModuleRegistry.registerModules([AllCommunityModule]);

const ReviewDetailsContent: React.FC = () => {
    const t = useTranslations();
    const pathname = usePathname();
    const router = useRouter();
    const gridRef = useRef<any>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const context = usePerformanceReviewStore((state) => state.context);
    const isInitialized = usePerformanceReviewStore((state) => state.isInitialized);
    const initializeContext = usePerformanceReviewStore((state) => state.initializeContext);
    const setContext = usePerformanceReviewStore((state) => state.setContext);

    const reviewIdFromPath = useMemo(() => {
        const segments = pathname.split('/').filter(Boolean);
        const lastSegment = segments[segments.length - 1] || '';
        if (lastSegment === 'views') {
            return 0;
        }
        const numericId = Number(lastSegment);
        return Number.isFinite(numericId) ? numericId : 0;
    }, [pathname]);

    const reviewId = reviewIdFromPath > 0 ? reviewIdFromPath : context?.reviewId ?? 0;

    useEffect(() => {
        if (!isInitialized) {
            initializeContext();
        }
    }, [initializeContext, isInitialized]);

    useEffect(() => {
        if (isInitialized && reviewIdFromPath > 0 && context?.reviewId !== reviewIdFromPath) {
            setContext({ reviewId: reviewIdFromPath });
        }
    }, [context?.reviewId, isInitialized, reviewIdFromPath, setContext]);

    useEffect(() => {
        if (isInitialized && reviewId <= 0) {
            router.replace('/me/performance/reviews');
        }
    }, [isInitialized, reviewId, router]);

    const { data, isLoading, error } = useMePerformanceReviewDetail(reviewId, isInitialized && reviewId > 0);

    const overallScore = (data?.total_actual_score ?? 0);
    const numberFormatter = new Intl.NumberFormat('en-US');

    const allRowData = useMemo(() => data?.points || [], [data?.points]);
    const totalRecords = allRowData.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const hasRecords = totalRecords > 0;

    const rowData = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        return allRowData.slice(start, end);
    }, [allRowData, currentPage, pageSize]);
    const showNoRecordsMessage = !isLoading && !error && rowData.length === 0;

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

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    useEffect(() => {
        fitColumnsToWidth();
    }, [fitColumnsToWidth, currentPage, pageSize]);

    const resetFilters = useCallback(() => {
        if (gridRef.current?.api) {
            const api = gridRef.current.api;
            api.setFilterModel(null);
            api.applyColumnState({ defaultState: { sort: null } });
            api.resetColumnState();

            // Re-fit after reset so default column layout is applied cleanly.
            setTimeout(() => {
                fitColumnsToWidth();
            }, 0);
        }
    }, [fitColumnsToWidth]);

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
        setCurrentPage(1);
    };

    const columnDefs = useMemo(
        () => [
            {
                headerName: '#',
                field: 'id',
                width: 80,
                minWidth: 70,
                maxWidth: 90,
                suppressSizeToFit: true,
                valueGetter: (params: any) => (params.node?.rowIndex ?? 0) + 1,
                sortable: false,
                filter: false,
            },
            { headerName: 'KPI Name', field: 'kpi_name' },
            { headerName: 'Matrix', field: 'score_description' },
            {
                headerName: 'Score',
                field: 'score',
                width: 110,
                minWidth: 95,
                maxWidth: 130,
                suppressSizeToFit: true,
                cellRenderer: (params: any) => (
                    <span className="badge bg-primary text-white">{params.value ?? '0'}</span>
                ),
            },
            {
                headerName: 'Weightage',
                field: 'weightage',
                valueFormatter: (params: any) => (params.value ? `${params.value}%` : '-'),
            },
            { headerName: 'Final Score', field: 'actual_score' },
            { headerName: 'Remarks', field: 'remarks' },
        ],
        []
    );

    const defaultColDef = useMemo(
        () => ({
            resizable: true,
            sortable: true,
            filter: !error,
            floatingFilter: !error,
            wrapText: true,
            autoHeight: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            filterParams: {
                debounceMs: 500,
            },
        }),
        [error]
    );

    return (
        <>
            <PageHeader
                heading={(
                    <div className="d-flex justify-content-between align-items-center">
                        <h1 className="page-title mb-0 fs-2">
                            {`My Review Details${data?.review_date ? ' - ' + data.review_date : ''}`}
                        </h1>
                        <Button className="btn-primary btn-sm" onClick={() => router.push('/me/performance/reviews')}>
                            <i className="pli-arrow-left me-1"></i> Back
                        </Button>
                    </div>
                )}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), url: '/me/performance/dashboard' },
                    { label: t('followBack.me.performance'), url: '/me/performance/dashboard' },
                    { label: t('followBack.me.myReviews'), url: '/me/performance/reviews' },
                    { label: 'My Review Details', url: '/me/performance/reviews/views' },
                ]}
            />

            <PerformanceTabs activeTab="reviews" />

            <>
                <Card>
                        <div className="card-body position-relative pb-0">
                            <div className="row g-3 align-items-stretch">
                                <div className="col-12 col-lg-9">
                                    <div className="rounded-3 border border-info-subtle bg-info bg-opacity-10 p-3 p-md-4 h-100">
                                        <div className="d-flex align-items-start gap-3">
                                            <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                                                <i className="pli-information fs-6"></i>
                                            </div>
                                            <div className="flex-grow-1">
                                                <h5 className="mb-2 fw-semibold">Review Notes</h5>
                                                <p className="mb-0 text-body-secondary fs-5">
                                                    Your attendance for this month is <strong>{data?.present_days ?? 0}%</strong>.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12 col-lg-3">
                                    <div className="rounded-3 border border-success-subtle bg-success bg-opacity-10 p-3 p-md-4 h-100 d-flex flex-column justify-content-center">
                                        <p className="text-success-emphasis mb-1 fw-semibold">Overall Score</p>
                                        <div className="d-flex align-items-end gap-2">
                                            <h2 className="mb-0 fw-bold text-success">{overallScore.toFixed(2)}</h2>
                                            <span className="badge bg-success-subtle text-success border border-success-subtle">out of 10</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card-body position-relative">
                            {(isLoading || error) && (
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
                                    {error ? (
                                        <div style={{ color: '#dc3545', fontWeight: 500, textAlign: 'center' }}>
                                            {error.message || 'Failed to load review detail'}
                                        </div>
                                    ) : (
                                        <BallSpinLoading />
                                    )}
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
                                            disabled={isLoading || !!error || !hasRecords}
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
                                            className="btn-danger btn-sm d-flex align-items-center"
                                            onClick={resetFilters}
                                            title={t('table.resetFilters')}
                                            disabled={isLoading || !!error || !hasRecords}
                                        >
                                            <i className="ti-reload icon-lg"></i>
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div style={{ height: 600, width: '100%', position: 'relative' }} className="ag-theme-quartz">
                                <AgGridReact
                                    ref={gridRef}
                                    theme="legacy"
                                    rowData={rowData}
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
                                />
                            </div>

                            {showNoRecordsMessage && (
                                <div className="text-center text-muted py-4">
                                    No KPI review points found.
                                </div>
                            )}

                            <nav className="mt-5" aria-label="Table navigation">
                                <div className="d-flex justify-content-between align-items-center">
                                    <p className="text-muted mb-0">
                                        {t('table.totalRecords')}:
                                        <strong className="ms-1">{numberFormatter.format(totalRecords)}</strong>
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

                                    <ul className="pagination mb-0">
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={onBtnPrev}
                                                disabled={currentPage === 1 || isLoading || !!error}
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
                                                    disabled={isLoading || !!error}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        ))}

                                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={onBtnNext}
                                                disabled={currentPage >= totalPages || isLoading || !!error || !hasRecords}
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
        </>
    );
};

const PerformanceReviewView: React.FC = () => {
    return (
        <QueryProvider>
            <ReviewDetailsContent />
        </QueryProvider>
    );
};

export default PerformanceReviewView;