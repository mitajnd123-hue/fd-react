'use client';

import React from 'react';

type LoanRequestFormData = {
    loan_type: string;
    loan_amount: string;
    total_emi_terms: string;
    disbursal_mode: string;
    disbursal_date: string;
    emi_start_date: string;
    rate_of_interest: string;
};

interface LoanRequestModalProps {
    show: boolean;
    loading: boolean;
    formData: LoanRequestFormData;
    errors: Record<string, string>;
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onSubmit: (event: React.FormEvent) => void;
    onClose: () => void;
}

export default function LoanRequestModal({ show, loading, formData, errors, onChange, onSubmit, onClose }: LoanRequestModalProps) {

    if (!show) return null;

    return (
        <>
            <div
                className="modal fade show d-block"
                tabIndex={-1}
                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            >
                <div className="modal-dialog modal-lg modal-dialog-centered">
                    <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
                        <div className="modal-header bg-primary text-white">
                            <h5 className="modal-title">
                                <i className="ti-wallet me-2"></i>
                                Request New Loan
                            </h5>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onClose}
                            ></button>
                        </div>
                        <form onSubmit={onSubmit}>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            Loan Amount <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="loan_amount"
                                            className={`form-control ${errors.loan_amount ? 'is-invalid' : ''}`}
                                            value={formData.loan_amount}
                                            onChange={onChange}
                                            placeholder="Enter amount"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                        {errors.loan_amount && (
                                            <div className="invalid-feedback">{errors.loan_amount}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            Total EMI Terms <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="total_emi_terms"
                                            className={`form-control ${errors.total_emi_terms ? 'is-invalid' : ''}`}
                                            value={formData.total_emi_terms}
                                            onChange={onChange}
                                            placeholder="Number of EMIs"
                                            min="1"
                                            required
                                        />
                                        {errors.total_emi_terms && (
                                            <div className="invalid-feedback">{errors.total_emi_terms}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            Disbursal Mode <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            name="disbursal_mode"
                                            className="form-select"
                                            value={formData.disbursal_mode}
                                            onChange={onChange}
                                            required
                                        >
                                            <option value="Payroll">Payroll</option>
                                            <option value="Outside Payroll">Outside Payroll</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            Disbursal Date <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            name="disbursal_date"
                                            className={`form-control ${errors.disbursal_date ? 'is-invalid' : ''}`}
                                            value={formData.disbursal_date}
                                            onChange={onChange}
                                            required
                                        />
                                        {errors.disbursal_date && (
                                            <div className="invalid-feedback">{errors.disbursal_date}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            EMI Start Date <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            name="emi_start_date"
                                            className={`form-control ${errors.emi_start_date ? 'is-invalid' : ''}`}
                                            value={formData.emi_start_date}
                                            onChange={onChange}
                                            required
                                        />
                                        {errors.emi_start_date && (
                                            <div className="invalid-feedback">{errors.emi_start_date}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold text-primary">
                                            Interest Rate (%) <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="rate_of_interest"
                                            className="form-control"
                                            value={formData.rate_of_interest}
                                            onChange={onChange}
                                            placeholder="6"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-top">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={onClose}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <i className="ti-check me-2"></i>
                                            Create Loan Request
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
