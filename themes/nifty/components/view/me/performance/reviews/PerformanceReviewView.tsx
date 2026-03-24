'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import withQueryProvider from '@/app/providers/withQueryProvider';
import { usePerformanceReviewViewTable } from '@/hooks/me-performance';
import {
    AgTableGrid,
    AgTablePagination,
    AgTableToolbar,
    ensureAgGridSetup,
} from '@/themes/nifty/components/common/ag-grid';

ensureAgGridSetup();

const ReviewDetailsContent: React.FC = () => {
    const t = useTranslations();
    const pathname = usePathname();
    const router = useRouter();

    const {
        data,
        isLoading,
        error,
        overallScore,
        hasRecords,
        rowData,
        showNoRecordsMessage,
        currentPage,
        pageSize,
        totalPages,
        totalRecords,
        gridRef,
        numberFormatter,
        columnDefs,
        defaultColDef,
        fitColumnsToWidth,
        onBtnResetFilters,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
    } = usePerformanceReviewViewTable(pathname);

    return (
        <>
            <PageHeader
                title="Performance Review"
                heading={
                    <div className="d-flex align-items-center justify-content-between w-100 flex-wrap gap-2">
                        <h1 className="page-title mb-0 fs-2">Performance Review {(data?.review_date ? ' - ' + data.review_date : '')}</h1>
                        <Button className="btn-primary btn-sm" onClick={() => router.push('/me/performance/reviews')}><i className="pli-arrow-left me-1"></i> Back</Button>
                    </div>
                }
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), url: '/me/performance/reviews' },
                    { label: t('followBack.me.performance'), url: '/me/performance/reviews' },
                    { label: t('followBack.me.myReviews'), url: '/me/performance/reviews' },
                    { label: 'Performance Review', url: pathname },
                ]}
            />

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

                            <AgTableToolbar
                                pageSize={pageSize}
                                pageSizeLabel={t('table.pageSize')}
                                onPageSizeChange={handlePageSizeChange}
                                controlsDisabled={isLoading || !!error || !hasRecords}
                                onResetFilters={onBtnResetFilters}
                                resetFiltersLabel={t('table.resetFilters')}
                                resetDisabled={isLoading || !!error || !hasRecords}
                            />

                            <div style={{ height: 600, width: '100%', position: 'relative' }} className="ag-theme-quartz">
                                <AgTableGrid
                                    gridRef={gridRef}
                                    rowData={rowData}
                                    columnDefs={columnDefs}
                                    defaultColDef={defaultColDef}
                                    height="100%"
                                    className="ag-theme-quartz"
                                    gridProps={{
                                        pagination: false,
                                        suppressCellFocus: false,
                                        enableCellTextSelection: true,
                                        animateRows: true,
                                        suppressPaginationPanel: true,
                                        loading: false,
                                        suppressNoRowsOverlay: true,
                                        onGridReady: fitColumnsToWidth,
                                        onFirstDataRendered: fitColumnsToWidth,
                                    }}
                                />
                            </div>

                            {showNoRecordsMessage && (
                                <div className="text-center text-muted py-4">
                                    No KPI review points found.
                                </div>
                            )}

                            <AgTablePagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalRecords={totalRecords}
                                pageSize={pageSize}
                                isLoading={isLoading || !!error || !hasRecords}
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
                </Card>
            </>
        </>
    );
};

export default withQueryProvider(ReviewDetailsContent);