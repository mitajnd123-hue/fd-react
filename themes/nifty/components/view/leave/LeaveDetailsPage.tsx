'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import {
  useLeaveBootstrap,
  useLeaveBalanceHistory,
  useLeaveTypePolicy,
} from '@/hooks/useLeave';

export default function LeaveDetailsPage() {
  const t = useTranslations();
  const params = useSearchParams();
  const year = new Date().getFullYear();
  const queryLeaveId = Number(params.get('leaveId') ?? 0);

  const { data: bootstrap, isLoading: balancesLoading } = useLeaveBootstrap(year);
  const leaveCards = bootstrap?.balances?.data ?? [];

  const [selectedLeaveId, setSelectedLeaveId] = useState<number>(queryLeaveId || 0);
  const [activeTab, setActiveTab] = useState<'history' | 'policy'>('history');

  useEffect(() => {
    if (selectedLeaveId > 0) return;
    if (queryLeaveId > 0) {
      setSelectedLeaveId(queryLeaveId);
      return;
    }
    if (leaveCards.length > 0) {
      setSelectedLeaveId(leaveCards[0].id);
    }
  }, [selectedLeaveId, queryLeaveId, leaveCards]);

  const selectedCard = useMemo(
    () => leaveCards.find((c) => c.id === selectedLeaveId),
    [leaveCards, selectedLeaveId]
  );

  const {
    data: historyData,
    isLoading: historyLoading,
    isError: historyError,
  } = useLeaveBalanceHistory(selectedLeaveId, year, activeTab === 'history');
  const {
    data: policyData,
    isLoading: policyLoading,
    isError: policyError,
  } = useLeaveTypePolicy(selectedLeaveId, year, activeTab === 'policy');

  const rows = historyData?.rows ?? [];

  return (
    <>
      <PageHeader
        title={t('leave.pageHeaderDetails')}
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: t('leave.pageHeaderDetails'), active: true },
        ]}
      />

      <div className="row g-3">
        <div className="col-12 col-lg-3">
          <Card className="shadow-sm">
            <div className="list-group list-group-flush">
              {balancesLoading ? (
                <div className="p-3 text-muted">{t('leave.loadingLeaveTypes')}</div>
              ) : leaveCards.length === 0 ? (
                <div className="p-3 text-muted">{t('leave.noLeaveTypesFound')}</div>
              ) : (
                leaveCards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`list-group-item list-group-item-action ${selectedLeaveId === c.id ? 'active' : ''}`}
                    onClick={() => setSelectedLeaveId(c.id)}
                  >
                    {c.name}
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="col-12 col-lg-9">
          <Card className="shadow-sm">
            <div className="card-body">
              <ul className="nav nav-tabs mb-3">
                <li className="nav-item">
                  <button type="button" className={`nav-link ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
                    {t('leave.balanceHistory')}
                  </button>
                </li>
                <li className="nav-item">
                  <button type="button" className={`nav-link ${activeTab === 'policy' ? 'active' : ''}`} onClick={() => setActiveTab('policy')}>
                    {t('leave.policy')}
                  </button>
                </li>
              </ul>

              {activeTab === 'history' ? (
                historyLoading ? (
                  <div className="text-muted">{t('leave.loadingBalanceHistory')}</div>
                ) : historyError ? (
                  <div className="alert alert-danger">{t('leave.failedToLoadBalanceHistory')}</div>
                ) : rows.length === 0 ? (
                  <div className="text-muted">{t('leave.noTransactionHistoryFor', { name: selectedCard?.name ?? t('leave.thisLeaveType') })}</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead>
                        <tr>
                          <th>{t('leave.transactionDate')}</th>
                          <th>{t('leave.change')}</th>
                          <th>{t('leave.balance')}</th>
                          <th>{t('leave.reason')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, i) => {
                          const positive = r.change >= 0;
                          return (
                            <tr key={`${r.transaction_date_iso}-${i}`}>
                              <td>{r.transaction_date}</td>
                              <td>
                                <span className={`badge ${positive ? 'bg-success' : 'bg-danger'} rounded-pill`}>
                                  {positive ? '+' : '-'} {Math.abs(r.change)}
                                </span>
                              </td>
                              <td>{r.balance}</td>
                              <td>{r.reason || t('leave.notAvailable')}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : policyLoading ? (
                <div className="text-muted">{t('leave.loadingPolicy')}</div>
              ) : policyError ? (
                <div className="alert alert-danger">{t('leave.failedToLoadPolicy')}</div>
              ) : !policyData?.policy ? (
                <div className="text-muted">{t('leave.noPolicyFor', { name: selectedCard?.name ?? t('leave.thisLeaveType') })}</div>
              ) : (
                <div className="border rounded p-3" dangerouslySetInnerHTML={{ __html: policyData.policy.content }} />
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
