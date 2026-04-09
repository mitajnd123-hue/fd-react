'use client';

import React from 'react';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';
import { formatCurrencyINR } from '@/utils/formatters';
import { useTranslations } from 'next-intl';

export { formatCurrencyINR };

export type LoanRequestFormData = {
    loan_type: string;
    loan_amount: string;
    total_emi_terms: string;
    disbursal_mode: string;
    disbursal_date: string;
    emi_start_date: string;
    rate_of_interest: string;
};

export interface LoanSummary {
    outstanding_principal: number;
    total_ongoing_emi: number;
    ongoing_loans_count: number;
    total_loan_amount: number;
    requested_loans_count: number;
}

export interface Loan {
    id?: number;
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
    disbursal_date?: string;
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

// ---------- Loan detail types ----------

export interface EmiScheduleRow {
    id: number;
    loan_id: number;
    emi_number: number;
    emi_date: string;
    payment_date: string | null;
    emi_amount: number;
    principal_component: number;
    interest_component: number;
    balance_remaining: number;
    emi_type: string;  // 'PRE-EMI' | 'EMI'
    status: string;    // 'PENDING' | 'PAID'
}

export interface LoanDetail {
    id: number;
    loan_type: string;
    loan_amount: number;
    outstanding_amount: number;
    emi_amount: number;
    total_emi_terms: number;
    remaining_emi_terms: number;
    emi_start_date: string;
    disbursal_date: string;
    disbursal_mode: string;
    rate_of_interest: number;
    status: string;
    loan_status: string | null;
    status_label: string;
    status_class: string;
    created_at: string;
    employee_name: string;
    employee_since: string | null;
    // Computed by backend
    total_interest: number;
    total_repayment: number;
    total_paid: number;
    paid_emi_count: number;
    skipped_emi_count: number;
    remaining_amount: number;
    upcoming_emi: EmiScheduleRow | null;
    schedule: EmiScheduleRow[];
}

export const columns = (t?: ReturnType<typeof useTranslations>): ColDef<Loan>[] => [
    {
        headerName: '#',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.node && params.node.rowIndex !== null ? params.node.rowIndex + 1 : null,
        width: 70,
        sortable: false,
        filter: false,
    },
    {
        headerName: t ? `${t('ewf.loan')} ${t('ewf.myLoan.amount')}` : 'Loan Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.loan_amount || 0)),
        minWidth: 150,
    },
    {
        headerName: t ? `${t('ewf.outstanding')} ${t('ewf.myLoan.amount')}` : 'Outstanding Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.outstanding_amount || 0)),
        minWidth: 170,
    },
    {
        headerName: t ? `${t('ewf.emi')} ${t('ewf.myLoan.amount')}` : 'Emi Amount',
        valueGetter: (params: ValueGetterParams<Loan>) => formatCurrencyINR(Number(params.data?.emi_amount || 0)),
        minWidth: 140,
    },
    {
        headerName: t ? `${t('ewf.emi')} ${t('ewf.myLoan.start')}` : 'EMI Start',
        field: 'emi_start_date',
        minWidth: 130,
        valueFormatter: (params) =>
            params.value ? new Date(params.value).toLocaleDateString() : '-',
    },
    // {
    //     headerName: 'Total Terms',
    //     valueGetter: (params: ValueGetterParams<Loan>) =>
           
    //     width: 120,
    // },
    {
        headerName: t ? t('ewf.myLoan.remainingTerms') : 'Remaining Terms',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            `${params.data?.remaining_emi_terms ?? params.data?.remaining_terms ?? '-'} / ${params.data?.total_emi_terms ?? params.data?.total_terms ?? '-'} ${t ? t('ewf.emi') : 'EMI'}`,
        width: 160,
    },
    {
        headerName: t ? t('ewf.myLoan.disbursalMode') : 'Disbursal Mode',
        valueGetter: (params: ValueGetterParams<Loan>) => params.data?.disbursal_mode || '-',
        cellRenderer: (params: ICellRendererParams<Loan>) => {
            const mode = params.data?.disbursal_mode || '-';
            const date = params.data?.disbursal_date;
            const monthYear = date
                ? new Date(date).toLocaleString('en-IN', { month: 'short', year: 'numeric' })
                : null;
            return (
                <div className="d-flex flex-column justify-content-center lh-sm pt-1">
                    <span>{mode}</span>
                    {monthYear && <small className="text-muted small pt-1">{monthYear}</small>}
                </div>
            );
        },
        minWidth: 150,
    },
    {
        headerName: t ? `${t('ewf.loan')} ${t('common.status')}` : 'Loan Status',
        valueGetter: (params: ValueGetterParams<Loan>) =>
            params.data?.status_label || params.data?.loan_status || params.data?.status || '-',
        cellRenderer: (params: ICellRendererParams<Loan>) => (
            <span className={`badge rounded-pill ${params.data?.status_class || 'bg-secondary'}`}>
                {params.value}
            </span>
        ),
        minWidth: 140,
    },
    {
        headerName: t ? t('common.action') : 'Action',
        sortable: false,
        filter: false,
        width: 110,
        cellRenderer: (params: ICellRendererParams<Loan>) => (
            <button
                className="btn btn-md btn-outline-primary px-2 py-1"
                onClick={() => params.context?.onView?.(params.data)}
            >
                <i className="ti-eye me-1"></i>{t ? t('common.view') : 'View'}
            </button>
        ),
    },
];
