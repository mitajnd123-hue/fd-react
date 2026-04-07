'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { AgTableGrid } from '@/themes/nifty/components/common/ag-grid';
import { useEwfLoanDetail } from '@/hooks/ewf/useEwfLoanDetail';
import { formatCurrencyINR as fmt, formatDateMedium as fmtDate, formatMonthYear as emiMonthLabel } from '@/utils/formatters';
import type { EmiScheduleRow } from './columns';
import { useTranslations } from 'next-intl';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

// ---------- types ----------

interface LoanDetailPanelProps {
    loanId: number;
    onBack: () => void;
}

// ---------- helpers ----------

const today = new Date().toISOString().slice(0, 10);

// ---------- EMI schedule AG Grid columns ----------

const getScheduleColDefs = (t: ReturnType<typeof useTranslations>): ColDef<EmiScheduleRow>[] => [
    {
        headerName: '#',
        valueGetter: (p) => (p.node?.rowIndex ?? 0) + 1,
        width: 55,
        maxWidth: 55,
        sortable: false,
        filter: false,
    },
    {
        headerName: t('ewf.myLoan.month'),
        valueGetter: (p) => (p.data?.emi_date ? fmtDate(p.data.emi_date) : '-'),
        flex: 2,
        minWidth: 120,
        sortable: false,
        filter: false,
    },
    {
        headerName: t('ewf.myLoan.type'),
        field: 'emi_type',
        flex: 1,
        minWidth: 85,
        sortable: false,
        filter: false,
        cellRenderer: (p: ICellRendererParams<EmiScheduleRow>) => (
            <span className={`badge rounded-pill px-2 ${p.value === 'PRE-EMI' ? 'bg-warning text-dark' : 'bg-primary'}`}>
                {p.value}
            </span>
        ),
    },
    {
        headerName: t('ewf.principal'),
        field: 'principal_component',
        flex: 1.5,
        minWidth: 100,
        sortable: false,
        filter: false,
        type: 'rightAligned',
        valueFormatter: (p) => fmt(p.value ?? 0),
    },
    {
        headerName: t('ewf.myLoan.interest'),
        field: 'interest_component',
        flex: 1.5,
        minWidth: 90,
        sortable: false,
        filter: false,
        type: 'rightAligned',
        valueFormatter: (p) => fmt(p.value ?? 0),
    },
    {
        headerName: `${t('ewf.total')} ${t('ewf.emi')}`,
        field: 'emi_amount',
        flex: 1.5,
        minWidth: 100,
        sortable: false,
        filter: false,
        type: 'rightAligned',
        valueFormatter: (p) => fmt(p.value ?? 0),
    },
    {
        headerName: t('ewf.myLoan.balanceLeft'),
        field: 'balance_remaining',
        flex: 1.5,
        minWidth: 100,
        sortable: false,
        filter: false,
        type: 'rightAligned',
        valueFormatter: (p) => fmt(p.value ?? 0),
    },
    {
        headerName: t('common.status'),
        field: 'status',
        flex: 1,
        minWidth: 90,
        sortable: false,
        filter: false,
        cellRenderer: (p: ICellRendererParams<EmiScheduleRow>) => {
            const isPaid    = p.value === 'PAID';
            const isSkipped = !isPaid && (p.data?.emi_date ?? '') < today && p.data?.emi_type === 'EMI';
            const cls   = isPaid ? 'bg-success' : isSkipped ? 'bg-danger' : 'bg-warning';
            const label = isPaid ? t('ewf.myLoan.paid') : isSkipped ? t('ewf.myLoan.skipped') : t('ewf.myLoan.pending');
            return <span className={`badge rounded-pill px-2 ${cls}`}>{label}</span>;
        },
    },
];

// ---------- presentational helpers ----------

function DetailRow({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) {
    return (
        <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
            <span className="text-body-emphasis">
                <i className={`${icon} me-2`}></i>{label}
            </span>
            <span className="fw-bold text-body-emphasis">{value}</span>
        </div>
    );
}

// ---------- component ----------

export default function LoanDetailPanel({ loanId, onBack }: LoanDetailPanelProps) {
    const t = useTranslations();
    const scheduleColDefs = React.useMemo(() => getScheduleColDefs(t), [t]);
    const [activeTab, setActiveTab] = useState<'details' | 'recovery'>('details');
    const { data: loan, isLoading, error, isRequested, isPendingDisbursal, isInProgress, paidVsLeftOption, principalVsInterestOption } = useEwfLoanDetail(loanId);

    return (
        <div>
            {/* Panel header — mirrors the screenshot's top bar */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0 fw-bold">
                    <i className="pli-receipt me-2 text-primary"></i>{t('ewf.myLoan.loanDetails')}
                </h5>
                <button className="btn btn-sm btn-outline-secondary" onClick={onBack}>
                    <i className="ti-arrow-left me-1"></i>{t('ewf.myLoan.backToloans')}
                </button>
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="d-flex justify-content-center align-items-center py-5">
                    <div className="spinner-border text-primary" role="status" />
                </div>
            )}

            {/* Error */}
            {error && !isLoading && (
                <div className="alert alert-danger">{(error as Error).message}</div>
            )}

            {loan && !isLoading && (
                <>
                    {/* Pending Approval banner */}
                    {isRequested && (
                        <div className="alert alert-warning d-flex align-items-start gap-2 mb-3 py-3">
                            <i className="ti-time fs-5 mt-1 text-warning flex-shrink-0"></i>
                            <div>
                                <strong>Pending Approval</strong>
                                <div className="small mt-1">
                                    Your loan request is awaiting admin approval. The EMI schedule below is tentative and will be confirmed upon approval.
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Approved — awaiting disbursement banner */}
                    {isPendingDisbursal && (
                        <div className="alert alert-info d-flex align-items-start gap-2 mb-3 py-3">
                            <i className="ti-check-box fs-5 mt-1 text-info flex-shrink-0"></i>
                            <div>
                                <strong>Approved — Pending Disbursement</strong>
                                <div className="small mt-1">
                                    Your loan has been approved by admin. The amount will be disbursed shortly as per the disbursal mode selected.
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Employee row */}
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                        <h6 className="fw-bold text-uppercase mb-0">{loan.employee_name || '—'}</h6>
                        <div className="text-end">
                            <div>
                                <span className="text-muted small me-1">{t('common.status')}:</span>
                                <span className={`badge rounded-pill px-3 ${loan.status_class}`}>{loan.status_label}</span>
                            </div>
                            {loan.employee_since && (
                                <div className="text-muted small mt-1">
                                    {t('ewf.myLoan.employeeSince')}: <strong>{fmtDate(loan.employee_since)}</strong>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Loan title + tab switcher */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div>
                            <h6 className="mb-0 fw-bold">
                                {fmt(loan.loan_amount)} – {loan.loan_type}
                            </h6>
                            <div className="text-muted small">
                                {isRequested ? 'Awaiting admin approval' : `Disbursed: ${fmtDate(loan.disbursal_date)}`}
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                className={`btn btn-sm ${activeTab === 'details' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setActiveTab('details')}
                            >
                                <i className="ti-receipt me-1"></i>{t('ewf.myLoan.loanDetails')}
                            </button>
                            <button
                                className={`btn btn-sm ${activeTab === 'recovery' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setActiveTab('recovery')}
                            >
                                <i className="ti-view-list-alt me-1"></i>{t('ewf.myLoan.loanRecoveryDetails')}
                            </button>
                        </div>
                    </div>

                    {/* Upcoming EMI info bar */}
                    {isInProgress && loan.upcoming_emi && (
                        <div className="alert alert-info py-2 small mb-3">
                            <i className="ti-info-alt me-1"></i>
                            {t('ewf.myLoan.upcomingEMI', {
                                amount: fmt(loan.upcoming_emi.emi_amount),
                                date: emiMonthLabel(loan.upcoming_emi.emi_date),
                            })}
                            {loan.disbursal_mode === 'Payroll' ? ` ${t('ewf.myLoan.withPayroll')}.` : '.'}
                        </div>
                    )}

                    {/* ── Loan Details tab ── */}
                    {activeTab === 'details' && (
                        <div className="row g-4">
                            {/* Left: charts */}
                            <div className="col-lg-5">
                                <div className="card border shadow-sm rounded-3 mb-3">
                                    <div className="card-body">
                                        <h6 className="fw-semibold text-center text-primary mb-2">{t('ewf.myLoan.totalAmountPaidVsLeft')}</h6>
                                        <ReactECharts option={paidVsLeftOption} style={{ height: 220 }} notMerge />
                                    </div>
                                </div>
                                <div className="card border shadow-sm rounded-3">
                                    <div className="card-body">
                                        <h6 className="fw-semibold text-center text-primary mb-2">{t('ewf.myLoan.principalVsInterest')}</h6>
                                        <ReactECharts option={principalVsInterestOption} style={{ height: 220 }} notMerge />
                                    </div>
                                </div>
                            </div>

                            {/* Right: detail card */}
                            <div className="col-lg-7">
                                <div className="card border shadow-sm rounded-3 h-100">
                                    <div className="card-body">
                                        <h6 className="fw-bold text-primary mb-3">
                                            <i className="pli-receipt me-2"></i>{t('ewf.myLoan.loanDetails')}
                                        </h6>
                                        <DetailRow icon="ti-loop"          label={t('ewf.myLoan.totalRepayment')}      value={fmt(loan.total_repayment)} />
                                        <DetailRow icon="pli-bank"         label={t('ewf.principal')}            value={fmt(loan.loan_amount)} />
                                        <DetailRow icon="pli-coins"        label={t('ewf.myLoan.interest')}             value={fmt(loan.total_interest)} />
                                        <DetailRow icon="ti-bar-chart"     label={`${t('ewf.outstanding')} ${t('ewf.principal')}`} value={fmt(loan.outstanding_amount)} />
                                        <DetailRow icon="ti-money"         label= {t('ewf.myLoan.remainingAmount')}     value={fmt(loan.remaining_amount)} />
                                        <DetailRow icon="ti-view-list-alt" label= {`${t('ewf.total')} ${t('ewf.myLoan.emiCount')}`}      value={loan.total_emi_terms} />
                                        <DetailRow icon="ti-check"         label={`${t('ewf.myLoan.paid')} ${t('ewf.myLoan.emiCount')}`}       value={loan.paid_emi_count} />
                                        <DetailRow icon="ti-alert"         label={`${t('ewf.myLoan.skipped')} ${t('ewf.myLoan.emiCount')}`}    value={loan.skipped_emi_count} />
                                        <DetailRow icon="pli-percentage"   label={t('ewf.myLoan.rate')}                 value={`${loan.rate_of_interest}% Reducing`} />
                                        <DetailRow icon="ti-calendar"      label=  {`${t('ewf.emi')} ${t('ewf.myLoan.start')}`}            value={fmtDate(loan.emi_start_date)} />
                                        <DetailRow icon="ti-truck"         label={t('ewf.myLoan.disbursalMode')}       value={loan.disbursal_mode || '-'} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Recovery Details tab ── */}
                    {activeTab === 'recovery' && (
                        <div>
                            {/* Charts */}
                            <div className="row g-3 mb-4">
                                <div className="col-md-6">
                                    <div className="card border shadow-sm rounded-3 h-100">
                                        <div className="card-body">
                                            <h6 className="fw-semibold text-center text-primary mb-2">{t('ewf.myLoan.totalAmountPaidVsLeft')}</h6>
                                            <ReactECharts option={paidVsLeftOption} style={{ height: 200 }} notMerge />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="card border shadow-sm rounded-3 h-100">
                                        <div className="card-body">
                                            <h6 className="fw-semibold text-center text-primary mb-2">{t('ewf.myLoan.principalVsInterest')}</h6>
                                            <ReactECharts option={principalVsInterestOption} style={{ height: 200 }} notMerge />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* EMI stat cards */}
                            <div className="row g-3 mb-4">
                                {([  
                                    { label: `${t('ewf.total')} ${t('ewf.emi')}`, value: loan.total_emi_terms,  color: 'text-primary-emphasis',   bg: 'bg-primary-subtle',   border: 'border border-primary-subtle' },
                                    { label: t('ewf.myLoan.paid'),       value: loan.paid_emi_count,   color: 'text-success-emphasis',   bg: 'bg-success-subtle',   border: 'border border-success-subtle' },
                                    { label: t('ewf.myLoan.pending'),    value: Math.max(0, (loan.total_emi_terms ?? 0) - (loan.paid_emi_count ?? 0) - (loan.skipped_emi_count ?? 0)), color: 'text-secondary-emphasis', bg: 'bg-secondary-subtle', border: 'border border-secondary-subtle' },
                                    { label: t('ewf.myLoan.skipped'),    value: loan.skipped_emi_count, color: 'text-danger-emphasis',    bg: 'bg-danger-subtle',    border: 'border border-danger-subtle' },
                                ] as const).map(({ label, value, color, bg, border }) => (
                                    <div key={label} className="col-6 col-md-3">
                                        <div className={`rounded-3 text-center py-3 px-2 ${bg} ${border}`}>
                                            <div className={`fs-2 fw-bold lh-1 mb-1 ${color}`}>{value ?? 0}</div>
                                            <div className="text-muted fw-medium">{label}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* EMI schedule table */}
                            <div className="card border shadow-sm rounded-3 overflow-hidden">
                                <div className="d-flex align-items-center px-3 py-2 border-bottom bg-primary text-white">
                                    <i className="ti-view-list-alt me-2 text-white"></i>
                                    <h6 className="fw-bold mb-0 text-white">{t('ewf.myLoan.emiRecoverySchedule')}</h6>
                                </div>
                                {loan.schedule.length === 0 ? (
                                    <div className="text-center py-5 text-muted">
                                        <i className="ti-calendar fs-3 d-block mb-2 opacity-50"></i>
                                        EMI schedule will be generated after admin approval.
                                    </div>
                                ) : (
                                    <AgTableGrid<EmiScheduleRow>
                                        rowData={loan.schedule}
                                        columnDefs={scheduleColDefs}
                                        isLoading={false}
                                        height={500}
                                        defaultColDef={{ resizable: true, floatingFilter: false }}
                                        gridProps={{
                                            pagination: false,
                                            suppressPaginationPanel: true,
                                            suppressCellFocus: true,
                                            animateRows: false,
                                            onGridSizeChanged: (p) => p.api.sizeColumnsToFit(),
                                            getRowStyle: (p) => {
                                                if (p.data?.status === 'PAID')                                         return { background: 'var(--bs-success-bg-subtle)' };
                                                if (p.data?.emi_type === 'PRE-EMI')                                    return { background: 'var(--bs-warning-bg-subtle)' };
                                                if ((p.data?.emi_date ?? '') < today && p.data?.emi_type === 'EMI')   return { background: 'var(--bs-danger-bg-subtle)' };
                                                return undefined;
                                            },
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
