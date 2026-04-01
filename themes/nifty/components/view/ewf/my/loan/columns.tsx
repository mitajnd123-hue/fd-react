'use client';

import React from 'react';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';

export type LoanRequestFormData = {
    loan_type: string;
    loan_amount: string;
    total_emi_terms: string;
    disbursal_mode: string;
    disbursal_date: string;
    emi_start_date: string;
    rate_of_interest: string;
};

export const formatCurrencyINR = (value: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

export interface LoanSummary {
    outstanding_principal: number;
    total_ongoing_emi: number;
    ongoing_loans_count: number;
    total_loan_amount: number;
}

export interface Loan {
    employee?: {
        emp_firstname?: string;
        emp_middle_name?: string;
        emp_lastname?: string;
    };
    loan_amount: number;
    outstanding_amount: number;
    emi_amount: number;
    loan_status: string;
    status: string;
    status_label?: string;
    status_class?: string;
    disbursal_mode?: string;
    remaining_emi_terms?: number;
    remaining_terms?: number;
    total_emi_terms?: number;
    total_terms?: number;
    emi_start_date: string;
}

export interface LoanApiResponse {
    success: boolean;
    data?: {
        summary?: LoanSummary;
        loans?: Loan[];
        optInStatus?: 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED';
        canAccessLoans?: boolean;
    };
    error?: string;
    message?: string;
}

export const columns = (): ColDef<Loan>[] => [
    {
        headerName: '#',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.node && params.node.rowIndex !== null ? params.node.rowIndex + 1 : null,
        width: 70,
        sortable: false,
        filter: false,
    },
    {
        headerName: 'Employee',
        valueGetter: (params: ValueGetterParams<Loan>) => {
            const e = params.data?.employee;
            return e ? `${e.emp_firstname ?? ''} ${e.emp_middle_name ?? ''} ${e.emp_lastname ?? ''}`.trim() : '-';
        },
        minWidth: 190,
    },
    {
        headerName: 'Loan Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.loan_amount || 0)),
        minWidth: 150,
    },
    {
        headerName: 'Outstanding Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.outstanding_amount || 0)),
        minWidth: 170,
    },
    {
        headerName: 'Disbursal Mode',
        valueGetter: (params: ValueGetterParams<Loan>) => params.data?.disbursal_mode || '-',
        minWidth: 150,
    },
    {
        headerName: 'Emi Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.emi_amount || 0)),
        minWidth: 140,
    },
    {
        headerName: 'Remaining Terms',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.data?.remaining_emi_terms ?? params.data?.remaining_terms ?? '-',
        width: 160,
    },
    {
        headerName: 'Total Terms',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.data?.total_emi_terms ?? params.data?.total_terms ?? '-',
        width: 120,
    },
    {
        headerName: 'EMI Start',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.data?.emi_start_date
                ? new Date(params.data.emi_start_date).toLocaleDateString()
                : '-',
        minWidth: 130,
    },
    {
        headerName: 'Loan Status',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.data?.status_label || params.data?.loan_status || params.data?.status || '-',
        cellRenderer: (params: ICellRendererParams<Loan>) => (
            <span className={`badge rounded-pill px-2 py-1 ${params.data?.status_class || 'bg-secondary'}`}>
                {params.value}
            </span>
        ),
        minWidth: 140,
    },
];
