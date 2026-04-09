'use client';

import React, { useMemo } from 'react';
import type { ColDef } from 'ag-grid-community';
import { AgTableGrid } from '@/themes/nifty/components/common/ag-grid';
import { formatCurrencyINR as fmt } from '@/utils/formatters';
import type { LoanRequestFormData } from './columns';

interface LoanRequestModalProps {
    show: boolean;
    loading: boolean;
    formData: LoanRequestFormData;
    errors: Record<string, string>;
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onSubmit: (event: React.FormEvent) => void;
    onClose: () => void;
}

// All months 4-24; options outside the allowed range are disabled based on loan amount tier
const ALL_MONTHS = Array.from({ length: 21 }, (_, i) => i + 4);

// Annual interest rate from env
const ANNUAL_RATE_PCT = parseFloat(process.env.NEXT_PUBLIC_EWF_ANNUAL_INTEREST_RATE ?? '6');
const MONTHLY_RATE = ANNUAL_RATE_PCT / 12 / 100;

interface RepaymentRule {
    minMonths: number;
    maxMonths: number;
}

function getRepaymentRule(loanAmount: number): RepaymentRule {
    if (loanAmount <= 0) {
        return { minMonths: 4, maxMonths: 24 };
    }
    if (loanAmount <= 50000) {
        return { minMonths: 4, maxMonths: 12 };
    }
    if (loanAmount <= 100000) {
        return { minMonths: 4, maxMonths: 18};
    }
    return { minMonths: 4, maxMonths: 24 };
}

// ---------- helpers ----------

function toMonthFirst(year: number, month: number): string {
    return `${year}-${String(month + 1).padStart(2, '0')}-01`;
}

function getMonthOptions(startYear: number, startMonth: number, count: number): Array<{ value: string; label: string }> {
    return Array.from({ length: count }, (_, i) => {
        const d = new Date(startYear, startMonth + i, 1);
        return {
            value: toMonthFirst(d.getFullYear(), d.getMonth()),
            label: d.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
        };
    });
}

// Starts from the disbursal month itself
function getEmiStartOptions(disbursalDate: string): Array<{ value: string; label: string }> {
    if (!disbursalDate) return [];
    const d = new Date(disbursalDate);
    return getMonthOptions(d.getFullYear(), d.getMonth(), 6);
}

// ---------- EMI calculation ----------

interface EmiRow {
    label: string;
    principal: number;
    interest: number;
    total: number;
    isPreEmi: boolean;
}

interface EmiSchedule {
    rows: EmiRow[];
    fixedPrincipal: number;
    totalInterest: number;
    totalPayable: number;
}

function calculateSchedule(
    loanAmount: number,
    totalTerms: number,
    disbursalDate: string,
    emiStartDate: string,
): EmiSchedule | null {
    if (!loanAmount || loanAmount <= 0 || !totalTerms || totalTerms <= 0 || !disbursalDate || !emiStartDate) {
        return null;
    }

    const fixedPrincipal = Math.round(loanAmount / totalTerms);
    const rows: EmiRow[] = [];

    const disbD = new Date(disbursalDate);
    const emiD = new Date(emiStartDate);
    const emiStartYM = emiD.getFullYear() * 12 + emiD.getMonth();

    // Pre-EMI rows — interest only on full principal
    let preDate = new Date(disbD.getFullYear(), disbD.getMonth(), 1);
    let preCount = 0;
    while (preDate.getFullYear() * 12 + preDate.getMonth() < emiStartYM) {
        preCount++;
        const interest = Math.round(loanAmount * MONTHLY_RATE);
        rows.push({
            label: `Pre-EMI ${preCount} (${preDate.toLocaleString('en-IN', { month: 'short', year: 'numeric' })})`,
            principal: 0,
            interest,
            total: interest,
            isPreEmi: true,
        });
        preDate = new Date(preDate.getFullYear(), preDate.getMonth() + 1, 1);
    }

    // Regular EMI rows — fixed principal, reducing interest
    let balance = loanAmount;
    for (let i = 1; i <= totalTerms; i++) {
        const interest = Math.round(balance * MONTHLY_RATE);
        const isLast = i === totalTerms;
        const principal = isLast ? balance : fixedPrincipal;
        balance = isLast ? 0 : balance - principal;
        const emiDate = new Date(emiD.getFullYear(), emiD.getMonth() + i - 1, 1);
        rows.push({
            label: `EMI ${i} (${emiDate.toLocaleString('en-IN', { month: 'short', year: 'numeric' })})`,
            principal,
            interest,
            total: principal + interest,
            isPreEmi: false,
        });
    }

    const totalInterest = rows.reduce((sum, r) => sum + r.interest, 0);
    return { rows, fixedPrincipal, totalInterest, totalPayable: loanAmount + totalInterest };
}

const emiColDefs: ColDef<EmiRow>[] = [
    { headerName: 'Month', field: 'label', flex: 3, minWidth: 180, sortable: false, filter: false },
    { headerName: 'Principal', field: 'principal', flex: 1, minWidth: 110, sortable: false, filter: false, type: 'rightAligned', valueFormatter: (p) => fmt(p.value ?? 0) },
    { headerName: 'Interest', field: 'interest', flex: 1, minWidth: 110, sortable: false, filter: false, type: 'rightAligned', valueFormatter: (p) => fmt(p.value ?? 0) },
    { headerName: 'Total EMI', field: 'total', flex: 1, minWidth: 110, sortable: false, filter: false, type: 'rightAligned', valueFormatter: (p) => fmt(p.value ?? 0) },
];

// ---------- component ----------

export default function LoanRequestModal({ show, loading, formData, errors, onChange, onSubmit, onClose }: LoanRequestModalProps) {
    const now = useMemo(() => new Date(), []);
    const disbursalOptions = useMemo(() => getMonthOptions(now.getFullYear(), now.getMonth(), 6), [now]);
    const emiStartOptions = useMemo(() => getEmiStartOptions(formData.disbursal_date), [formData.disbursal_date]);

    const loanAmount = parseFloat(formData.loan_amount) || 0;
    const totalTerms = parseInt(formData.total_emi_terms) || 0;
    const rule = getRepaymentRule(loanAmount);
    const schedule = useMemo(
        () => calculateSchedule(loanAmount, totalTerms, formData.disbursal_date, formData.emi_start_date),
        [loanAmount, totalTerms, formData.disbursal_date, formData.emi_start_date],
    );

    const fireChange = (name: string, value: string) =>
        onChange({ target: { name, value } } as unknown as React.ChangeEvent<HTMLSelectElement>);

    if (!show) return null;

    return (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-xl modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">

                    <div className="modal-header bg-primary text-white py-3">
                        <div>
                            <h5 className="modal-title mb-0 fw-bold text-white">
                                <i className="ti-wallet me-2"></i>Request New Loan
                            </h5>
                            <small className="opacity-75 text-white">Enter loan details to preview month-wise principal, interest, and payable amount.</small>
                        </div>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose} />
                    </div>

                    <form onSubmit={onSubmit}>
                        <div className="modal-body p-4" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 200px)' }}>

                            {/* Row 1 — Loan Amount + Repayment Period */}
                            <div className="row g-3 mb-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold text-primary">
                                        <span className="me-1 fw-bold">₹</span>Loan Amount <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="loan_amount"
                                        className={`form-control ${errors.loan_amount ? 'is-invalid' : ''}`}
                                        value={formData.loan_amount}
                                        onChange={onChange}
                                        placeholder="Enter amount"
                                        min="1"
                                        step="1"
                                        required
                                    />
                                    {errors.loan_amount && <div className="invalid-feedback">{errors.loan_amount}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold text-primary">
                                        <i className="ti-calendar me-1"></i>Repayment Period (Months)
                                        <i className="ti-info-alt ms-1 text-muted small dashboardCursorPointer" title="Total number of monthly EMIs to repay the loan"></i>
                                        <span className="text-danger"> *</span>
                                    </label>
                                    <select
                                        name="total_emi_terms"
                                        className={`form-select ${errors.total_emi_terms ? 'is-invalid' : ''}`}
                                        value={formData.total_emi_terms}
                                        onChange={onChange}
                                        required
                                    >
                                        <option value="">Select months</option>
                                        {ALL_MONTHS.map((m) => (
                                            <option
                                                key={m}
                                                value={String(m)}
                                                disabled={m < rule.minMonths || m > rule.maxMonths}
                                            >
                                                {m} Months
                                            </option>
                                        ))}
                                    </select>
                                    {errors.total_emi_terms && <div className="invalid-feedback">{errors.total_emi_terms}</div>}
                                </div>
                            </div>

                            {/* Row 2 — Disbursal Month + EMI Start Month */}
                            <div className="row g-3 mb-4">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold text-primary">
                                        <i className="ti-calendar me-1"></i>Disbursal Month
                                        <i className="ti-info-alt ms-1 text-muted small dashboardCursorPointer" title="Month in which you want to receive the loan amount"></i>
                                    </label>
                                    <select
                                        name="disbursal_date"
                                        className="form-select"
                                        value={formData.disbursal_date}
                                        onChange={(e) => {
                                            onChange(e);
                                            // Auto-advance EMI start to immediately next month
                                            const d = new Date(e.target.value);
                                            const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
                                            fireChange('emi_start_date', toMonthFirst(next.getFullYear(), next.getMonth()));
                                        }}
                                    >
                                        {disbursalOptions.map((o) => (
                                            <option key={o.value} value={o.value}>{o.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold text-primary">
                                        <i className="ti-timer me-1"></i>EMI Start Month
                                        <i className="ti-info-alt ms-1 text-muted small dashboardCursorPointer" title="Month from which your EMI will start."></i>
                                    </label>
                                    <select
                                        name="emi_start_date"
                                        className="form-select"
                                        value={formData.emi_start_date}
                                        onChange={onChange}
                                    >
                                        {emiStartOptions.map((o) => (
                                            <option key={o.value} value={o.value}>{o.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Calculated preview — only shown when enough data entered */}
                            {schedule && (
                                <>
                                    {/* Principal per month */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold text-primary small">
                                            <i className="pli-money me-1"></i>Principal Portion per Month (Interest Extra)
                                            <i className="ti-info-alt ms-1 text-muted dashboardCursorPointer" title="Fixed principal deducted each month. Interest is charged on remaining balance and reduces over time."></i>
                                        </label>
                                        <div className="bg-light border rounded px-3 py-2 fw-bold text-dark">
                                            {fmt(schedule.fixedPrincipal)}
                                        </div>
                                    </div>

                                    {/* EMI breakdown — AG Grid */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold text-primary small">
                                            <i className="ti-view-list-alt me-1"></i>Month-wise EMI Breakdown
                                        </label>
                                        <AgTableGrid<EmiRow>
                                            rowData={schedule.rows}
                                            columnDefs={emiColDefs}
                                            isLoading={false}
                                            height={280}
                                            defaultColDef={{ resizable: false, floatingFilter: false }}
                                            gridProps={{
                                                pagination: false,
                                                suppressPaginationPanel: true,
                                                suppressCellFocus: true,
                                                animateRows: false,
                                                getRowStyle: (params) =>
                                                    params.data?.isPreEmi ? { background: 'var(--bs-warning-bg-subtle)' } : undefined,
                                            }}
                                        />
                                    </div>

                                    {/* Totals */}
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold text-primary small">
                                                <span className="me-1 fw-bold">₹</span>Total Interest (Including Pre-EMI)
                                            </label>
                                            <div className="bg-light border rounded px-3 py-2 fw-bold text-dark">
                                                {fmt(schedule.totalInterest)}
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold text-primary small">
                                                <i className="pli-money-bag me-1"></i>Total Amount Payable
                                            </label>
                                            <div className="bg-light border rounded px-3 py-2 fw-bold text-dark">
                                                {fmt(schedule.totalPayable)}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Disclaimer */}
                            <div className="alert alert-warning py-2 mb-0 small">
                                <i className="ti-info-alt me-1"></i>
                                Final approval is subject to fund availability and waiting list priority. Admin reserves the right to revise the loan amount and repayment period.
                            </div>
                        </div>

                        <div className="modal-footer border-top">
                            <button type="button" className="btn btn-outline-secondary px-4" onClick={onClose} disabled={loading}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary px-4" disabled={loading || !schedule}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <i className="ti-check me-2"></i>
                                        Apply Loan
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
