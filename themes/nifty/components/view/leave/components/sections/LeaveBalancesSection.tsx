'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import type { LeaveBalanceCard } from '@/types/leave.types';
import { nextAppUrl } from '@/hooks/useLeave';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

function LeaveBalanceCardComponent({ card }: { card: LeaveBalanceCard }) {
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
          <a href={nextAppUrl(`/leave/me/details?leaveId=${card.id}`)} className="small text-primary">
            {t('leave.viewDetails')}
          </a>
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

export default function LeaveBalancesSection({ cards, loading }: { cards: LeaveBalanceCard[]; loading: boolean }) {
  const t = useTranslations();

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
              <LeaveBalanceCardComponent card={card} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
