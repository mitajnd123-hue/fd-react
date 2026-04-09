'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

function WeeklyStatsChart({ data, categories }: { data: number[]; categories: string[] }) {
  const option = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: categories, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', minInterval: 0.5 },
      series: [{ data, type: 'bar', itemStyle: { color: '#4e73df', borderRadius: [4, 4, 0, 0] }, barMaxWidth: 36 }],
      grid: { left: 30, right: 10, top: 10, bottom: 30 },
    }),
    [data, categories]
  );

  return <ReactECharts option={option} style={{ height: 200 }} notMerge />;
}

function MonthlyStatsChart({ data }: { data: number[] }) {
  const t = useTranslations();
  const monthLabels = useMemo(
    () => [
      t('leave.monthJan'),
      t('leave.monthFeb'),
      t('leave.monthMar'),
      t('leave.monthApr'),
      t('leave.monthMay'),
      t('leave.monthJun'),
      t('leave.monthJul'),
      t('leave.monthAug'),
      t('leave.monthSep'),
      t('leave.monthOct'),
      t('leave.monthNov'),
      t('leave.monthDec'),
    ],
    [t]
  );

  const option = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: monthLabels, axisLabel: { fontSize: 10 } },
      yAxis: { type: 'value', minInterval: 0.5 },
      series: [{ data, type: 'bar', itemStyle: { color: '#1cc88a', borderRadius: [4, 4, 0, 0] }, barMaxWidth: 30 }],
      grid: { left: 30, right: 10, top: 10, bottom: 30 },
    }),
    [data, monthLabels]
  );

  return <ReactECharts option={option} style={{ height: 200 }} notMerge />;
}

function ConsumedTypesChart({ data }: { data: { name: string; y: number; color: string }[] }) {
  const t = useTranslations();
  const seriesData = useMemo(
    () => data.map((item) => ({ name: item.name, value: item.y, itemStyle: { color: item.color } })),
    [data]
  );

  const option = useMemo(
    () => ({
      tooltip: {
        trigger: 'item',
        formatter: (params: { name: string; value: number; percent: number }) =>
          `${params.name}: ${params.value} ${t('leave.daysSuffix')} (${params.percent}%)`,
      },
      series: [
        {
          name: t('leave.consumed'),
          type: 'pie',
          radius: ['55%', '80%'],
          center: ['50%', '50%'],
          data: seriesData,
          label: { show: false },
          emphasis: { label: { show: false } },
        },
      ],
      graphic: [{ type: 'text', left: 'center', top: 'middle', style: { text: t('leave.consumed'), fill: '#666', fontSize: 12 } }],
    }),
    [seriesData, t]
  );

  return <ReactECharts option={option} style={{ height: 200 }} notMerge />;
}

export default function LeaveStatsSection({
  weekly,
  monthly,
  consumed,
  loading,
}: {
  weekly: { data: number[]; categories: string[] } | null;
  monthly: { data: number[] } | null;
  consumed: { data: { name: string; y: number; color: string }[] } | null;
  loading: boolean;
}) {
  const t = useTranslations();
  const weeklyData = weekly?.data ?? new Array(7).fill(0);
  const weeklyCategories = weekly?.categories ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const monthlyData = monthly?.data ?? new Array(12).fill(0);
  const consumedData = consumed?.data ?? [];

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.myLeaveStats')}</h5>
      <div className="row g-3">
        <div className="col-12 col-md-4">
          <Card className="shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-semibold text-muted small">{t('leave.weeklyStats')}</span>
              </div>
              {loading ? <div className="text-center py-4 text-muted small">{t('leave.loading')}</div> : <WeeklyStatsChart data={weeklyData} categories={weeklyCategories} />}
            </div>
          </Card>
        </div>

        <div className="col-12 col-md-4">
          <Card className="shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-semibold text-muted small">{t('leave.consumedLeaveTypes')}</span>
              </div>
              {loading ? (
                <div className="text-center py-4 text-muted small">{t('leave.loading')}</div>
              ) : consumedData.length === 0 ? (
                <div className="text-center py-5 text-muted small">{t('leave.noData')}</div>
              ) : (
                <ConsumedTypesChart data={consumedData} />
              )}
            </div>
          </Card>
        </div>

        <div className="col-12 col-md-4">
          <Card className="shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-semibold text-muted small">{t('leave.monthlyStats')}</span>
              </div>
              {loading ? <div className="text-center py-4 text-muted small">{t('leave.loading')}</div> : <MonthlyStatsChart data={monthlyData} />}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
