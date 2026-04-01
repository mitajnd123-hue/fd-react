'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../../ui-element/Card';
import { useTranslations } from 'next-intl';
import type { EmployeeAgTableUser } from '@/hooks/employee/interface/employeeInterface';
import { useEmployeeAgTable } from '@/hooks/employee/useEmployeeAgTable';
import withQueryProvider from '@/app/providers/withQueryProvider';
import {
    AgTableErrorAlert,
    AgTableGrid,
    AgTablePagination,
    AgTableToolbar,
} from '@/themes/nifty/components/common/ag-grid';

const AgTablesContent: React.FC = () => {
    const t = useTranslations();

    const {
        currentPage,
        pageSize,
        gridRef,
        numberFormatter,
        totalRecords,
        effectiveTotalPages,
        agTableData,
        columnDefs,
        defaultColDef,
        dataLoading,
        dataError,
        onBtnExport,
        resetFilters,
        onFilterChanged,
        onFilterModified,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
    } = useEmployeeAgTable();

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

                    <AgTableErrorAlert error={dataError} fallbackMessage="Failed to load data" />

                    <AgTableToolbar
                        pageSize={pageSize}
                        pageSizeLabel={t('table.pageSize')}
                        onPageSizeChange={handlePageSizeChange}
                        onExport={onBtnExport}
                        exportLabel={t('table.export')}
                        onResetFilters={resetFilters}
                        resetFiltersLabel={t('table.resetFilters')}
                    />

                    <AgTableGrid<EmployeeAgTableUser>
                        gridRef={gridRef}
                        rowData={agTableData}
                        columnDefs={columnDefs}
                        defaultColDef={defaultColDef}
                        isLoading={dataLoading}
                        gridProps={{
                            pagination: false,
                            suppressCellFocus: false,
                            rowSelection: {
                                mode: 'multiRow',
                                checkboxes: true,
                                headerCheckbox: true,
                            },
                            enableCellTextSelection: true,
                            animateRows: true,
                            suppressPaginationPanel: true,
                            loading: false,
                            suppressNoRowsOverlay: true,
                            onFilterChanged,
                            onFilterModified,
                        }}
                    />

                    <AgTablePagination
                        currentPage={currentPage}
                        totalPages={effectiveTotalPages}
                        totalRecords={totalRecords}
                        pageSize={pageSize}
                        isLoading={dataLoading}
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
    );
};

export default withQueryProvider(AgTablesContent);