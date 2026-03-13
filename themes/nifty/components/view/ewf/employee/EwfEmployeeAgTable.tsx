'use client';

import React, { useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ColDef, ModuleRegistry } from 'ag-grid-community';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

ModuleRegistry.registerModules([AllCommunityModule]);

type OptInRow = {
    id: number;
    empNumber: string;
    employee: string;
    month: string;
    totalContribution: number;
    profitShare: number;
    contributionPercent: number;
    status: 'APPROVED' | 'PENDING';
    approvedBy: string;
};

type OptOutRow = {
    id: number;
    empNumber: string;
    employee: string;
    month: string;
    totalContribution: number;
    refundContribution: number;
    refundPercent: number;
    retainedAmount: number;
    optOutDate: string;
    optOutStatus: 'APPROVED' | 'PENDING';
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
});

const optInRows: OptInRow[] = [
    { id: 1, empNumber: 'NU1001', employee: 'Aarav Patel', month: '2025-09-01', totalContribution: 32000, profitShare: 2840, contributionPercent: 2.21, status: 'APPROVED', approvedBy: 'Mehul Shah' },
    { id: 2, empNumber: 'NU1027', employee: 'Diya Mehta', month: '2025-10-01', totalContribution: 27500, profitShare: 2440, contributionPercent: 1.90, status: 'APPROVED', approvedBy: 'Mehul Shah' },
    { id: 3, empNumber: 'NU1072', employee: 'Ishan Trivedi', month: '2025-11-01', totalContribution: 41000, profitShare: 3645, contributionPercent: 2.83, status: 'PENDING', approvedBy: '-' },
    { id: 4, empNumber: 'NU1103', employee: 'Kavya Joshi', month: '2025-12-01', totalContribution: 36000, profitShare: 3200, contributionPercent: 2.49, status: 'APPROVED', approvedBy: 'Mehul Shah' },
    { id: 5, empNumber: 'NU1139', employee: 'Rohan Vyas', month: '2026-01-01', totalContribution: 29500, profitShare: 2622, contributionPercent: 2.04, status: 'APPROVED', approvedBy: 'Mehul Shah' },
];

const optOutRows: OptOutRow[] = [
    { id: 101, empNumber: 'NU0892', employee: 'Nidhi Parmar', month: '2025-07-01', totalContribution: 16500, refundContribution: 15800, refundPercent: 95.76, retainedAmount: 700, optOutDate: '2025-08-12', optOutStatus: 'APPROVED' },
    { id: 102, empNumber: 'NU0910', employee: 'Parth Desai', month: '2025-08-01', totalContribution: 22000, refundContribution: 20900, refundPercent: 95.00, retainedAmount: 1100, optOutDate: '2025-09-04', optOutStatus: 'PENDING' },
    { id: 103, empNumber: 'NU0944', employee: 'Sneha Rana', month: '2025-09-01', totalContribution: 18500, refundContribution: 17700, refundPercent: 95.68, retainedAmount: 800, optOutDate: '2025-10-09', optOutStatus: 'APPROVED' },
];

function formatMonth(value: string) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return dateFormatter.format(parsed);
}

export default function EwfEmployeeAgTable() {
    const [activeTab, setActiveTab] = useState<'optIn' | 'optOut'>('optIn');

    const totalOptInContribution = useMemo(
        () => optInRows.filter((row) => row.status === 'APPROVED').reduce((sum, row) => sum + row.totalContribution, 0),
        [],
    );

    const totalFundProfit = useMemo(
        () => optInRows.filter((row) => row.status === 'APPROVED').reduce((sum, row) => sum + row.profitShare, 0),
        [],
    );

    const optInColumnDefs = useMemo<ColDef<OptInRow>[]>(
        () => [
            { headerName: 'EMP #', field: 'empNumber', minWidth: 110 },
            { headerName: 'Employee', field: 'employee', minWidth: 180 },
            {
                headerName: 'Month',
                field: 'month',
                minWidth: 130,
                valueFormatter: (params: { value: string }) => formatMonth(params.value),
            },
            {
                headerName: 'Total Contribution',
                field: 'totalContribution',
                minWidth: 180,
                cellClass: 'text-success fw-bold',
                valueFormatter: (params: { value: number }) => currencyFormatter.format(params.value),
            },
            {
                headerName: 'Profit Share / %',
                minWidth: 210,
                valueGetter: (params) => {
                    if (!params.data) return '';
                    return `${currencyFormatter.format(params.data.profitShare)} | ${params.data.contributionPercent.toFixed(2)}%`;
                },
            },
            {
                headerName: 'Status',
                field: 'status',
                minWidth: 130,
                cellRenderer: (params: { value: string }) => {
                    const isApproved = params.value === 'APPROVED';
                    const className = isApproved ? 'badge bg-success' : 'badge bg-warning text-dark';
                    return `<span class="${className}">${params.value}</span>`;
                },
            },
            { headerName: 'Approved By', field: 'approvedBy', minWidth: 150 },
        ],
        [],
    );

    const optOutColumnDefs = useMemo<ColDef<OptOutRow>[]>(
        () => [
            { headerName: 'EMP #', field: 'empNumber', minWidth: 110 },
            { headerName: 'Employee', field: 'employee', minWidth: 180 },
            {
                headerName: 'Month',
                field: 'month',
                minWidth: 130,
                valueFormatter: (params: { value: string }) => formatMonth(params.value),
            },
            {
                headerName: 'Total Contribution',
                field: 'totalContribution',
                minWidth: 180,
                valueFormatter: (params: { value: number }) => currencyFormatter.format(params.value),
            },
            {
                headerName: 'Refund Contribution',
                field: 'refundContribution',
                minWidth: 180,
                cellClass: 'text-success fw-bold',
                valueFormatter: (params: { value: number }) => currencyFormatter.format(params.value),
            },
            {
                headerName: 'Refund % / Difference',
                minWidth: 210,
                valueGetter: (params) => {
                    if (!params.data) return '';
                    return `${params.data.refundPercent.toFixed(2)}% | ${currencyFormatter.format(params.data.retainedAmount)} retained`;
                },
            },
            {
                headerName: 'Opt-Out Date',
                field: 'optOutDate',
                minWidth: 140,
                valueFormatter: (params: { value: string }) => {
                    const parsed = new Date(params.value);
                    if (Number.isNaN(parsed.getTime())) return params.value;
                    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed);
                },
            },
            {
                headerName: 'Status',
                field: 'optOutStatus',
                minWidth: 130,
                cellRenderer: (params: { value: string }) => {
                    const isApproved = params.value === 'APPROVED';
                    const className = isApproved ? 'badge bg-success' : 'badge bg-warning text-dark';
                    return `<span class="${className}">${params.value}</span>`;
                },
            },
        ],
        [],
    );

    const defaultColDef = useMemo(
        () => ({
            sortable: true,
            filter: true,
            floatingFilter: true,
            resizable: true,
            flex: 1,
            minWidth: 120,
        }),
        [],
    );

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

                    <div className="ag-theme-quartz" style={{ height: 560, width: '100%' }}>
                        {activeTab === 'optIn' ? (
                            <AgGridReact<OptInRow>
                                theme="legacy"
                                rowData={optInRows}
                                columnDefs={optInColumnDefs}
                                defaultColDef={defaultColDef}
                                pagination
                                paginationPageSize={10}
                                suppressCellFocus
                                animateRows
                            />
                        ) : (
                            <AgGridReact<OptOutRow>
                                theme="legacy"
                                rowData={optOutRows}
                                columnDefs={optOutColumnDefs}
                                defaultColDef={defaultColDef}
                                pagination
                                paginationPageSize={10}
                                suppressCellFocus
                                animateRows
                            />
                        )}
                    </div>
                </div>
            </Card>
        </>
    );
}
