'use client';

import React from 'react';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useTranslations } from 'next-intl';
import LoanRequestModal from './LoanRequestModal';
import LoanDetailPanel from './LoanDetailPanel';
import LoanTable from './table';
import { useEwfMyLoan } from '@/hooks/ewf/useEwfMyLoan';
import OptInStatusPanel from '../OptInStatusPanel';
import withQueryProvider from '@/app/providers/withQueryProvider';
import { useLoanDetailStore } from '@/stores/useLoanDetailStore';
// import '@/public/nifty/assets/css/dashboard/dashboard.css';

function LoanContent() {
    const t = useTranslations();
    const [selectedLoanId, setSelectedLoanId] = React.useState<number | null>(null);
    const [hoveredBtn, setHoveredBtn] = React.useState(false);
    const loanDetailStore = useLoanDetailStore();

    const openLoanDetail = React.useCallback((id: number) => {
        loanDetailStore.setContext({ loanId: id });
        setSelectedLoanId(id);
    }, [loanDetailStore]);

    const closeLoanDetail = React.useCallback(() => {
        loanDetailStore.clearContext();
        setSelectedLoanId(null);
    }, [loanDetailStore]);
    const {
        activeSubTab,
        setActiveSubTab,
        summaryLoading,
        tableLoading,
        error,
        statusMessage,
        optInStatus,
        canAccessLoans,
        summary,
        loans,
        showLoanModal,
        setShowLoanModal,
        submitLoading,
        formData,
        formErrors,
        requestLoading,
        handleFormChange,
        submitLoanRequest,
        closeLoanModal,
        handleRequestOptIn,
        tabTitle,
        summaryCards,
        hasOutstandingLoan,
        hasPendingLoan,
    } = useEwfMyLoan();

    const subTabs = [
        { key: 'outstanding', label: `${t('ewf.outstanding')} ${t('ewf.loans')}` },
        { key: 'cleared', label: `${t('ewf.cleared')} ${t('ewf.loans')}` },
        { key: 'rejected', label: `${t('ewf.rejected')} ${t('ewf.loans')}` },
        { key: 'request', label: `${t('ewf.request')} ${t('ewf.loans')}` },
    ];

    // "New Request Loan" button 
    const loanBlocked = hasOutstandingLoan || hasPendingLoan;
    const loanBlockedMessage = hasOutstandingLoan
        ? 'You already have an outstanding loan. New request not allowed.'
        : 'You already have a pending loan request/disbursement. You cannot request a new loan.';

    const newLoanSlot = activeSubTab === 'request' ? (
        <div className="position-relative d-inline-block">
            <button
                className={`btn btn-sm ${loanBlocked ? 'btn-secondary' : 'btn-success'}`}
                onClick={() => !loanBlocked && setShowLoanModal(true)}
                disabled={loanBlocked}
                onMouseEnter={() => loanBlocked && setHoveredBtn(true)}
                onMouseLeave={() => setHoveredBtn(false)}
            >
                <i className="ti-plus me-1"></i>
                {t('ewf.new')} {t('ewf.request')} {t('ewf.loan')}
            </button>
            {loanBlocked && hoveredBtn && (
                <div
                    className="position-absolute bg-dark text-white rounded px-2 py-1 small"
                    style={{ bottom: '110%', right: 0, whiteSpace: 'nowrap', zIndex: 20, pointerEvents: 'none' }}
                >
                    <i className="ti-info-alt me-1"></i>
                    {loanBlockedMessage}
                </div>
            )}
        </div>
    ) : undefined;

    return (
        <>
            <Card className="shadow-sm border-0 rounded-3">
                <div className="card-body p-4">
                    {summaryLoading && !summary && (
                        <div className="alert alert-info" role="alert">
                            {t('common.loading')} {t('ewf.loan')}
                        </div>
                    )}

                    {error && !tableLoading && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {!summaryLoading && !error && !canAccessLoans && (
                        <OptInStatusPanel
                            status={optInStatus}
                            message={statusMessage}
                            loading={requestLoading}
                            onRequestOptIn={handleRequestOptIn}
                        />
                    )}

                    {canAccessLoans && !summaryLoading && summary && (
                        <div className="row g-3 mb-4">
                            {summaryCards.map((card) => (
                                <div className="col-sm-6 col-xl-3" key={card.key}>
                                    <div className={`card shadow-sm border-0 h-100 overflow-hidden ${card.cardClass}`}>
                                        <div className="card-body p-4">
                                            <div className="d-flex align-items-center justify-content-between gap-3">
                                                <div>
                                                    <div className="small text-uppercase fw-semibold text-body-emphasis mb-1">{card.title}</div>
                                                    <div className={`fw-bold text-body-emphasis text-break ${card.valueClass}`}>{card.value}</div>
                                                </div>
                                                <div className={`d-flex align-items-center justify-content-center ${card.iconWrapClass}`}>
                                                    <i className={`${card.icon} fs-4 ${card.iconTextClass}`}></i>
                                                </div>
                                            </div>
                                        </div>
                                        <div className={card.footerClass}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {canAccessLoans && (
                        <div className="mb-3 px-2 py-2 rounded-3">
                            <ul className="nav nav-pills p-0 gap-2" role="tablist">
                                {subTabs.map((tab) => (
                                    <li className="nav-item" key={tab.key}>
                                        <button
                                            className={`nav-link px-4 py-2 rounded-pill fw-semibold border ${
                                                activeSubTab === tab.key
                                                    ? 'active bg-primary text-white border-primary'
                                                    : 'text-body-secondary border-light-subtle'
                                            }`}
                                            onClick={() => { setActiveSubTab(tab.key); closeLoanDetail(); }}
                                        >
                                            {tab.label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {canAccessLoans && selectedLoanId === null && activeSubTab === 'request' && (
                        <div
                            className={`alert d-flex align-items-center gap-2 py-2 mb-3 border-0 rounded-3 ${
                                hasOutstandingLoan
                                    ? 'alert-warning'
                                    : hasPendingLoan
                                    ? 'alert-info'
                                    : 'alert-success'
                            }`}
                            role="alert"
                        >
                            <i className={`flex-shrink-0 ${
                                hasOutstandingLoan
                                    ? 'ti-alert text-warning'
                                    : hasPendingLoan
                                    ? 'ti-info-alt text-info'
                                    : 'ti-check text-success'
                            }`}></i>
                            <span>
                                {hasOutstandingLoan
                                    ? 'You have an active outstanding loan. Please complete repayment before requesting a new loan.'
                                    : hasPendingLoan
                                    ? 'Your loan request is currently pending approval or disbursement. New requests are not allowed until it is resolved.'
                                    : 'You are eligible to submit a new loan request.'}
                            </span>
                        </div>
                    )}

                    {canAccessLoans && selectedLoanId === null && (
                        <LoanTable
                            loans={loans}
                            loading={tableLoading}
                            resetKey={activeSubTab}
                            tabTitle={tabTitle}
                            newLoanSlot={newLoanSlot}
                            onView={(loan) => loan.id && openLoanDetail(loan.id)}
                        />
                    )}

                    {canAccessLoans && selectedLoanId !== null && (
                        <LoanDetailPanel
                            loanId={selectedLoanId}
                            onBack={() => closeLoanDetail()}
                        />
                    )}
                </div>
            </Card>

            {canAccessLoans && (
                <LoanRequestModal
                    show={showLoanModal}
                    loading={submitLoading}
                    formData={formData}
                    errors={formErrors}
                    onChange={handleFormChange}
                    onSubmit={submitLoanRequest}
                    onClose={closeLoanModal}
                />
            )}
        </>
    );
}

export default withQueryProvider(LoanContent);
