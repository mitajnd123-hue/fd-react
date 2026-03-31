'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '@/themes/nifty/components/ui-element/Card';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { useTranslations } from 'next-intl';
import type { PerformanceKpis } from '@/hooks/me-performance/interface/mePerformanceReviewsInterface';
import { usePerformanceKpisTable } from '@/hooks/me-performance';
import withQueryProvider from '@/app/providers/withQueryProvider';
import {
    AgTableGrid,
    AgTablePagination,
    AgTableToolbar,
    ensureAgGridSetup,
} from '@/themes/nifty/components/common/ag-grid';
import PerformanceTabs from '@/themes/nifty/components/view/me/performance/common/PerformanceTabs';

ensureAgGridSetup();

const AgTablesContent: React.FC = () => {
    const t = useTranslations();

    const {
        currentPage,
        pageSize,
        totalPages,
        gridRef,
        numberFormatter,
        agTableData,
        columnDefs,
        defaultColDef,
        emptyStateMessage,
        totalRecords,
        hasRecords,
        dataLoading,
        dataError,
        showNoRecordsMessage,
        resetFilters,
        onFilterChanged,
        onFilterModified,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
        fitColumnsToWidth,
    } = usePerformanceKpisTable();

    return (
        <>
            <PageHeader
                title={t('followBack.me.myKpis')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), url: '/me/performance/dashboard' },
                    { label: t('followBack.me.performance'), url: '/me/performance/dashboard' },
                    { label: t('followBack.me.myKpis'), url: '/me/performance/kpis' },
                ]}
            />

            <PerformanceTabs activeTab="kpis" />

            <Card>
                <div className="card-body">

                    <>
                        <AgTableToolbar
                            pageSize={pageSize}
                            pageSizeLabel={t('table.pageSize')}
                            onPageSizeChange={handlePageSizeChange}
                            controlsDisabled={dataLoading || !!dataError || !hasRecords}
                            onResetFilters={resetFilters}
                            resetFiltersLabel={t('table.resetFilters')}
                            resetDisabled={dataLoading || !!dataError || !hasRecords}
                        />

                        {/* ==== TABLE AREA ==== */}
                        <div style={{
                            width: '100%',
                            position: 'relative',
                            minHeight: dataLoading || !!dataError
                                ? 220
                                : showNoRecordsMessage
                                    ? 'auto'
                                    : undefined
                        }}
                            className="ag-theme-quartz">
                            {(dataLoading || dataError || showNoRecordsMessage) && (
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
                                    {dataError ? (
                                        <div style={{ color: '#dc3545', fontWeight: 500, textAlign: 'center' }}>
                                            {dataError?.message || 'Failed to load data'}
                                        </div>
                                    ) : showNoRecordsMessage ? (
                                        <div style={{ color: '#6c757d', fontWeight: 500, textAlign: 'center' }}>
                                            {emptyStateMessage}
                                        </div>
                                    ) : (
                                        <BallSpinLoading />
                                    )}
                                </div>
                            )}

                            <AgTableGrid<PerformanceKpis>
                                gridRef={gridRef}
                                rowData={agTableData}
                                columnDefs={columnDefs}
                                defaultColDef={defaultColDef}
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
                                    onFilterChanged,
                                    onFilterModified,
                                }}
                            />

                        </div>

                        {showNoRecordsMessage && (
                            <div className="text-center text-muted py-4">
                                No KPI records found.
                            </div>
                        )}

                        <AgTablePagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalRecords={totalRecords}
                            pageSize={pageSize}
                            isLoading={dataLoading || !hasRecords}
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
                    </>

                </div>
            </Card>
        </>
    );
};

export default withQueryProvider(AgTablesContent);