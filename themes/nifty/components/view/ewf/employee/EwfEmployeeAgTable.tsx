'use client';

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import { AgTableGrid, AgTablePagination, AgTableToolbar, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import {
    useEwfEmployeeTable,
} from '@/hooks/ewf/useEwfEmployeeTable';
import type { OptInRow, OptOutRow } from '@/hooks/ewf/interface/ewfEmployeeTableInterface';

ensureAgGridSetup();

export default function EwfEmployeeAgTable() {
    const {
        activeTab,
        onTabChange,
        pageSize,
        onPageSizeChange,
        safeCurrentPage,
        totalPages,
        totalRecords,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        pagedOptInRows,
        pagedOptOutRows,
        gridProps,
        optInRows,
        optOutRows,
        optInColumnDefs,
        optOutColumnDefs,
        totalOptInContribution,
        totalFundProfit,
        currencyFormatter,
        defaultColDef,
    } = useEwfEmployeeTable();

    return (
        <>
            <PageHeader
                title="Employee Welfare Fund Contributors"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'EWF Contributors', active: true },
                ]}
            />

            <Card>
                <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                        <h5 className="mb-0">EWF Contributors</h5>
                        <div className="d-flex gap-2">
                            <span className="badge bg-success-subtle text-success px-3 py-2">Total Approved Contribution: {currencyFormatter.format(totalOptInContribution)}</span>
                            <span className="badge bg-primary-subtle text-primary px-3 py-2">Fund Profit: {currencyFormatter.format(totalFundProfit)}</span>
                        </div>
                    </div>

                    <ul className="nav nav-tabs mb-3" role="tablist">
                        <li className="nav-item" role="presentation">
                            <button
                                type="button"
                                className={`nav-link ${activeTab === 'optIn' ? 'active' : ''}`}
                                onClick={() => onTabChange('optIn')}
                            >
                                OPT-IN ({optInRows.length})
                            </button>
                        </li>
                        <li className="nav-item" role="presentation">
                            <button
                                type="button"
                                className={`nav-link ${activeTab === 'optOut' ? 'active' : ''}`}
                                onClick={() => onTabChange('optOut')}
                            >
                                OPT-OUT ({optOutRows.length})
                            </button>
                        </li>
                        
                    </ul>

                    <AgTableToolbar
                        pageSize={pageSize}
                        pageSizeLabel="Page Size"
                        onPageSizeChange={onPageSizeChange}
                        
                    />

                    <div>
                        {activeTab === 'optIn' ? (
                            <AgTableGrid<OptInRow>
                                rowData={pagedOptInRows}
                                columnDefs={optInColumnDefs}
                                defaultColDef={defaultColDef}
                                className="ag-theme-quartz"
                                gridProps={gridProps}
                            />
                        ) : (
                            <AgTableGrid<OptOutRow>
                                rowData={pagedOptOutRows}
                                columnDefs={optOutColumnDefs}
                                defaultColDef={defaultColDef}
                                className="ag-theme-quartz"
                                gridProps={gridProps}
                            />
                        )}

                        <AgTablePagination
                            currentPage={safeCurrentPage}
                            totalPages={totalPages}
                            totalRecords={totalRecords}
                            pageSize={pageSize}
                            labels={{
                                totalRecords: 'Total Records',
                                showing: 'Showing',
                                to: 'to',
                                previous: 'Previous',
                                next: 'Next',
                            }}
                            onPrev={onBtnPrev}
                            onNext={onBtnNext}
                            onGoToPage={onBtnGoToPage}
                        />
                    </div>
                </div>
            </Card>
        </>
    );
}
