'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import type { LeaveBalanceCard } from '@/hooks/me-leave/interface/leaveInterface';
import { useLeaveBalanceHistory, useLeaveTypePolicy } from '@/hooks/me-leave/useLeave';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

// ── Balance Detail Modal ──────────────────────────────────────────────────────
function LeaveBalanceDetailModal({
  card,
  year,
  onClose,
}: {
  card: LeaveBalanceCard;
  year: number;
  onClose: () => void;
}) {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useState<'history' | 'policy'>('history');

  const { data: historyData, isLoading: historyLoading, isError: historyError } =
    useLeaveBalanceHistory(card.id, year, activeTab === 'history');
  const { data: policyData, isLoading: policyLoading, isError: policyError } =
    useLeaveTypePolicy(card.id, year, activeTab === 'policy');

  const rows = historyData?.rows ?? [];

  return (
    <>
      {/* Backdrop */}
      <div
        className="position-fixed top-0 start-0 w-100 h-100"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
        onClick={onClose}
      />

      {/* Modal panel */}
      <div
        className="position-fixed top-50 start-50 translate-middle bg-white rounded-3 shadow overflow-hidden"
        style={{ zIndex: 1055, width: '90%', maxWidth: 680, maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="d-flex align-items-center justify-content-between px-4 py-3"
          style={{ background: 'linear-gradient(135deg, #26c6da 0%, #00acc1 100%)', flexShrink: 0 }}
        >
          <h5 className="mb-0 text-white fw-bold">{card.name}</h5>
          <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close" />
        </div>

        {/* Tabs */}
        <div className="px-4 border-bottom bg-white" style={{ flexShrink: 0 }}>
          <ul className="nav nav-tabs border-0">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                {t('leave.balanceHistory')}
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'policy' ? 'active' : ''}`}
                onClick={() => setActiveTab('policy')}
              >
                {t('leave.policy')}
              </button>
            </li>
          </ul>
        </div>

        {/* Scrollable body */}
        <div className="p-4 overflow-auto flex-grow-1">
          {activeTab === 'history' ? (
            historyLoading ? (
              <div className="d-flex align-items-center text-muted py-4">
                <div className="spinner-border spinner-border-sm me-2" role="status" />
                {t('leave.loadingBalanceHistory')}
              </div>
            ) : historyError ? (
              <div className="alert alert-danger">{t('leave.failedToLoadBalanceHistory')}</div>
            ) : rows.length === 0 ? (
              <div className="text-muted text-center py-4">
                {t('leave.noTransactionHistoryFor', { name: card.name })}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th className="fw-semibold">{t('leave.transactionDate')}</th>
                      <th className="fw-semibold">{t('leave.change')}</th>
                      <th className="fw-semibold">{t('leave.balance')}</th>
                      <th className="fw-semibold">{t('leave.reason')}</th>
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
                              {positive ? '+' : ''}{r.change}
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
            <div className="d-flex align-items-center text-muted py-4">
              <div className="spinner-border spinner-border-sm me-2" role="status" />
              {t('leave.loadingPolicy')}
            </div>
          ) : policyError ? (
            <div className="alert alert-danger">{t('leave.failedToLoadPolicy')}</div>
          ) : !policyData?.policy ? (
            <div className="text-muted text-center py-4">
              {t('leave.noPolicyFor', { name: card.name })}
            </div>
          ) : (
            <div
              className="border rounded p-3"
              dangerouslySetInnerHTML={{ __html: policyData.policy.content }}
            />
          )}
        </div>
      </div>
    </>
  );
}

// ── Individual Balance Card ───────────────────────────────────────────────────
function LeaveBalanceCardComponent({
  card,
  onViewDetails,
}: {
  card: LeaveBalanceCard;
  onViewDetails: (card: LeaveBalanceCard) => void;
}) {
  const t = useTranslations();
  const { chartData } = card;

  const seriesData = useMemo(() => {
    const fromSeries = chartData.series.map((s) => ({
      name: s.name,
      value: s.y,
      itemStyle: s.color ? { color: s.color } : {},
    }));

    if (fromSeries.length > 0) return fromSeries;

    const fromFooter = chartData.footerSeries
      .filter((f) => !f.isInfinite)
      .map((f) => ({ name: f.name, value: Number(f.y || 0), itemStyle: f.color ? { color: f.color } : {} }))
      .filter((f) => f.value > 0);

    if (fromFooter.length > 0) return fromFooter;

    return [{ name: t('leave.noData'), value: 1, itemStyle: { color: '#eee' } }];
  }, [chartData.series, chartData.footerSeries, t]);

  const safeChartHeight = Math.max(Number(chartData.chartHeight ?? 180), 140);

  const option = useMemo(
    () => ({
      tooltip: { show: chartData.showTooltip, trigger: 'item' },
      series: [
        {
          name: card.name,
          type: 'pie',
          radius: [`${chartData.innerSize}%`, '95%'],
          center: ['50%', '50%'],
          data: seriesData,
          label: { show: false },
          emphasis: { label: { show: false } },
        },
      ],
      graphic: chartData.centerText
        ? [{ type: 'text', left: 'center', top: 'middle', style: { text: chartData.centerText, fill: '#444', fontSize: 13, fontWeight: 'bold' } }]
        : [],
    }),
    [seriesData, chartData, card.name]
  );

  return (
    <Card className="shadow-sm h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="fw-semibold">{card.name}</span>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none"
            onClick={() => onViewDetails(card)}
          >
            {t('leave.viewDetails')}
          </button>
        </div>

        <ReactECharts option={option} style={{ height: safeChartHeight }} notMerge />

        {chartData.footerSeries.length > 0 && (
          <div className="d-flex justify-content-around mt-2">
            {chartData.footerSeries.map((f) => (
              <div key={f.name} className="text-center">
                <div className="fw-bold" style={{ color: f.color ?? undefined }}>
                  {f.isInfinite ? '∞' : f.display}
                </div>
                <div className="text-muted" style={{ fontSize: 11 }}>
                  {f.name}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

export default function LeaveBalancesSection({ cards, loading, year }: { cards: LeaveBalanceCard[]; loading: boolean; year: number }) {
  const t = useTranslations();
  const [selectedCard, setSelectedCard] = useState<LeaveBalanceCard | null>(null);

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.leaveBalances')}</h5>
      {loading ? (
        <div className="text-muted small">{t('leave.loadingBalances')}</div>
      ) : cards.length === 0 ? (
        <div className="text-muted small py-3">{t('leave.noBalanceData')}</div>
      ) : (
        <div className="row g-3">
          {cards.map((card) => (
            <div key={card.id} className="col-12 col-sm-6 col-md-3">
              <LeaveBalanceCardComponent card={card} onViewDetails={setSelectedCard} />
            </div>
          ))}
        </div>
      )}

      {selectedCard && (
        <LeaveBalanceDetailModal
          card={selectedCard}
          year={year}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  );
}
