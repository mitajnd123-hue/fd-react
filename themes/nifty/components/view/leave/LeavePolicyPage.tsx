'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useLeavePolicies, useLeaveBootstrap } from '@/hooks/useLeave';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

function PolicyChart({ card }: { card?: { name: string; chartData: { series: Array<{ name: string; y: number; color?: string }>; innerSize: number; centerText: string; showTooltip: boolean } } }) {
  const t = useTranslations();
  const seriesData = useMemo(() => {
    if (!card?.chartData?.series?.length) return [{ name: t('leave.noData'), value: 1, itemStyle: { color: '#eee' } }];
    return card.chartData.series.map((s) => ({
      name: s.name,
      value: s.y,
      itemStyle: s.color ? { color: s.color } : undefined,
    }));
  }, [card]);

  const option = useMemo(
    () => ({
      tooltip: { show: card?.chartData?.showTooltip ?? true, trigger: 'item' },
      legend: { orient: 'vertical', right: 0, top: 'middle' },
      series: [
        {
          name: card?.name ?? t('leave.policy'),
          type: 'pie',
          radius: [`${card?.chartData?.innerSize ?? 70}%`, '90%'],
          center: ['42%', '50%'],
          data: seriesData,
          label: { show: false },
          emphasis: { label: { show: false } },
        },
      ],
      graphic: card?.chartData?.centerText
        ? [
            {
              type: 'text',
              left: '42%',
              top: 'middle',
              style: {
                text: card.chartData.centerText,
                fill: '#666',
                fontWeight: 'bold',
                textAlign: 'center',
              },
            },
          ]
        : [],
    }),
    [card, seriesData]
  );

  return <ReactECharts option={option} style={{ height: 260 }} notMerge />;
}

export default function LeavePolicyPage() {
  const t = useTranslations();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/app';
  const year = new Date().getFullYear();
  const { data, isLoading, isError } = useLeavePolicies(year);
  const { data: bootstrap } = useLeaveBootstrap(year);

  const policies = data?.policies ?? [];
  const cards = bootstrap?.balances?.data ?? [];
  const [activeId, setActiveId] = useState<number | null>(null);

  useEffect(() => {
    if (!activeId && policies.length > 0) {
      setActiveId(policies[0].id);
    }
  }, [activeId, policies]);

  const activePolicy = policies.find((p) => p.id === activeId) ?? policies[0] ?? null;
  const activeCard = cards.find((c) => c.id === activePolicy?.leave_type_id);

  return (
    <div className="bg-white border rounded-3">
      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
        <h5 className="mb-0 text-info-emphasis" style={{ fontSize: 24 }}>
          <i className="bi bi-info-circle me-2 text-info" />
          {t('leave.policyExplanation')}
        </h5>
        <Link href={`${basePath}/leave/me/index`} className="btn btn-sm btn-light border" aria-label={t('leave.close')}>
          <i className="bi bi-x-lg" />
        </Link>
      </div>

      <div className="p-3">
        {isLoading ? (
          <div className="text-muted">{t('leave.loadingPolicies')}</div>
        ) : isError ? (
          <div className="alert alert-danger">{t('leave.unableToLoadPolicies')}</div>
        ) : policies.length === 0 ? (
          <div className="alert alert-info">{t('leave.noActivePoliciesFound')}</div>
        ) : (
          <>
            <ul className="nav nav-tabs mb-3" role="tablist">
              {policies.map((p) => (
                <li className="nav-item" key={p.id} role="presentation">
                  <button
                    type="button"
                    className={`nav-link ${activePolicy?.id === p.id ? 'active' : ''}`}
                    onClick={() => setActiveId(p.id)}
                  >
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>

            <div className="row g-2">
              <div className="col-12 col-lg-8">
                <div className="p-2" dangerouslySetInnerHTML={{ __html: activePolicy?.content ?? '' }} />
              </div>
              <div className="col-12 col-lg-4">
                <PolicyChart card={activeCard as any} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
