'use client';

import { useMemo, memo } from 'react';
import dynamic from 'next/dynamic';
import Card from '../../ui-element/Card';
import { useLeaveBootstrap, nextAppUrl } from '@/hooks/me-leave/useLeave';
import type { LeaveBalanceCard } from '@/hooks/me-leave/interface/leaveInterface';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

// ── Mini donut for each leave type ───────────────────────────────────────────
const LeaveDonut = memo(function LeaveDonut({ card }: { card: LeaveBalanceCard }) {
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

    return [{ name: 'No Data', value: 1, itemStyle: { color: '#e9ecef' } }];
  }, [chartData.series, chartData.footerSeries]);

  const option = useMemo(
    () => ({
      tooltip: { show: false },
      series: [
        {
          type: 'pie',
          radius: [`${chartData.innerSize ?? 60}%`, '92%'],
          center: ['50%', '50%'],
          data: seriesData,
          label: { show: false },
          emphasis: { label: { show: false }, scale: false },
        },
      ],
      graphic: chartData.centerText
        ? [{
            type: 'text',
            left: 'center',
            top: 'middle',
            style: { text: chartData.centerText, fill: '#444', fontSize: 12, fontWeight: 'bold' },
          }]
        : [],
    }),
    [seriesData, chartData]
  );

  return (
    <div className="leaveBalanceItem text-center">
      {/* Donut chart */}
      <ReactECharts option={option} style={{ height: 90, width: '100%' }} notMerge />

      {/* Footer values (e.g. "12 Days", "0 Leave") */}
      {chartData.footerSeries.length > 0 && (
        <div className="d-flex justify-content-center gap-2 flex-wrap mt-1">
          {chartData.footerSeries.map((f) => (
            <div key={f.name} className="text-center">
              <div
                className="fw-bold leaveBalanceValue"
                style={{ color: f.color ?? '#495057' }}
              >
                {f.isInfinite ? '∞' : f.display}
              </div>
              <div className="text-muted leaveBalanceLabel">{f.name}</div>
            </div>
          ))}
        </div>
      )}

      {/* Leave type name */}
      <div className="leaveBalanceName text-truncate mt-1" title={card.name}>
        {card.name}
      </div>
    </div>
  );
});

// ── Main dashboard widget ─────────────────────────────────────────────────────
function DashboardLeaveBalances() {
  const { data, isLoading } = useLeaveBootstrap();
  const cards = data?.balances?.data ?? [];
  const visibleCount = data?.balances?.visibleCount ?? cards.length;
  const visibleCards = cards.slice(0, visibleCount || 8);
  const leaveUrl = nextAppUrl('/leave/me/index');

  return (
    <Card className="shadow-sm border-0">
      {/* Header */}
      <div className="card-header border-bottom py-3 px-4">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center justify-content-center rounded dashboardIcon36 leaveBalanceIcon">
              <i className="pli-calendar-4 text-white fs-5"></i>
            </div>
            <div>
              <h5 className="mb-0 fw-bold">Leave Balances</h5>
              <small className="text-muted">Current year overview</small>
            </div>
          </div>
          <a
            href={leaveUrl}
            className="btn btn-sm btn-outline-secondary px-3"
          >
            View All
          </a>
        </div>
      </div>

      {/* Body */}
      <div className="card-body px-4 py-3">
        {isLoading ? (
          <div className="d-flex align-items-center justify-content-center py-4 text-muted gap-2">
            <div className="spinner-border spinner-border-sm" role="status" />
            <span>Loading balances…</span>
          </div>
        ) : visibleCards.length === 0 ? (
          <div className="text-center py-4">
            <div className="mb-2 mx-auto d-flex align-items-center justify-content-center bg-body-secondary rounded-circle dashboardEmptyStateCircle">
              <i className="pli-calendar-4 fs-1 text-muted opacity-25"></i>
            </div>
            <p className="text-muted mb-0">No leave balance data available</p>
          </div>
        ) : (
          <div className="leaveBalanceGrid">
            {visibleCards.map((card) => (
              <LeaveDonut key={card.id} card={card} />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

export default memo(DashboardLeaveBalances);
