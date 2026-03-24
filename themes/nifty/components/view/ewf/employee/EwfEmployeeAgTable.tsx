'use client';

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import { AgTableGrid, ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import {
    useEwfEmployeeTable,
    type OptInRow,
    type OptOutRow,
} from '@/hooks/ewf/useEwfEmployeeTable';

ensureAgGridSetup();

export default function EwfEmployeeAgTable() {
    const {
        activeTab,
        setActiveTab,
        optInRows,
        optOutRows,
        totalOptInContribution,
        totalFundProfit,
        currencyFormatter,
        optInColumnDefs,
        optOutColumnDefs,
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
                                onClick={() => setActiveTab('optIn')}
                            >
                                OPT-IN ({optInRows.length})
                            </button>
                        </li>
                        <li className="nav-item" role="presentation">
                            <button
                                type="button"
                                className={`nav-link ${activeTab === 'optOut' ? 'active' : ''}`}
                                onClick={() => setActiveTab('optOut')}
                            >
                                OPT-OUT ({optOutRows.length})
                            </button>
                        </li>
                    </ul>

                    <div>
                        {activeTab === 'optIn' ? (
                            <AgTableGrid<OptInRow>
                                rowData={optInRows}
                                columnDefs={optInColumnDefs}
                                defaultColDef={defaultColDef}
                                height={560}
                                className="ag-theme-quartz"
                                gridProps={{
                                    pagination: true,
                                    paginationPageSize: 10,
                                    suppressCellFocus: true,
                                    animateRows: true,
                                }}
                            />
                        ) : (
                            <AgTableGrid<OptOutRow>
                                rowData={optOutRows}
                                columnDefs={optOutColumnDefs}
                                defaultColDef={defaultColDef}
                                height={560}
                                className="ag-theme-quartz"
                                gridProps={{
                                    pagination: true,
                                    paginationPageSize: 10,
                                    suppressCellFocus: true,
                                    animateRows: true,
                                }}
                            />
                        )}
                    </div>
                </div>
            </Card>
        </>
    );
}
