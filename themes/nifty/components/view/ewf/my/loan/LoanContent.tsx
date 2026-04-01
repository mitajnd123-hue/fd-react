'use client';

import React from 'react';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useTranslations } from 'next-intl';
import LoanRequestModal from './LoanRequestModal';
import LoanTable from './table';
import { useEwfMyLoan } from '@/hooks/ewf/useEwfMyLoan';
import OptInStatusPanel from '../OptInStatusPanel';
import withQueryProvider from '@/app/providers/withQueryProvider';
import '@/public/nifty/assets/css/dashboard/dashboard.css';

function LoanContent() {
    const t = useTranslations();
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
    } = useEwfMyLoan();

    const subTabs = [
        { key: 'outstanding', label: `${t('ewf.outstanding')} ${t('ewf.loans')}` },
        { key: 'cleared', label: `${t('ewf.cleared')} ${t('ewf.loans')}` },
        { key: 'request', label: `${t('ewf.request')} ${t('ewf.loans')}` },
    ];

    // "New Request Loan" button — passed into the table toolbar's right slot
    const newLoanSlot = activeSubTab === 'request' ? (
        <button
            className="btn btn-sm btn-success"
            onClick={() => setShowLoanModal(true)}
        >
            <i className="ti-plus me-1"></i>
            {t('ewf.new')} {t('ewf.request')} {t('ewf.loan')}
        </button>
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
                                            onClick={() => setActiveSubTab(tab.key)}
                                        >
                                            {tab.label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {canAccessLoans && (
                        <LoanTable
                            loans={loans}
                            loading={tableLoading}
                            resetKey={activeSubTab}
                            tabTitle={tabTitle}
                            newLoanSlot={newLoanSlot}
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
