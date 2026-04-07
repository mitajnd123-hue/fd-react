'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { ensureAgGridSetup } from '@/themes/nifty/components/common/ag-grid';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import { useLeaveBootstrap } from '@/hooks/me-leave/useLeave';
import PendingRequestsSection from './components/sections/PendingRequestsSection';
import LeaveStatsSection from './components/sections/LeaveStatsSection';
import LeaveBalancesSection from './components/sections/LeaveBalancesSection';
import LeaveHistorySection from './components/sections/LeaveHistorySection';
import LeaveConversionsSection from './components/sections/LeaveConversionsSection';
import CompOffSection from './components/sections/CompOffSection';
import WfhSection from './components/sections/WfhSection';
import PartialLeaveDrawer from './components/drawers/PartialLeaveDrawer';
import RequestLeaveDrawer from './components/drawers/RequestLeaveDrawer';
import ConvertPartialLeaveDrawer from './components/drawers/ConvertPartialLeaveDrawer';
import CompOffRequestDrawer from './components/drawers/CompOffRequestDrawer';
import WfhRequestDrawer from './components/drawers/WfhRequestDrawer';
import LeavePolicyDrawer from './components/drawers/LeavePolicyDrawer';

ensureAgGridSetup();

export default function LeaveDashboard() {
  const t = useTranslations();
  const { showLoading, hideLoading } = useLoading();
  const currentCalYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentCalYear);
  const [showPartialLeave, setShowPartialLeave] = useState(false);
  const [showRequestLeave, setShowRequestLeave] = useState(false);
  const [showConvertDrawer, setShowConvertDrawer] = useState(false);
  const [showCompOffDrawer, setShowCompOffDrawer] = useState(false);
  const [showWfhDrawer, setShowWfhDrawer] = useState(false);
  const [showPolicyDrawer, setShowPolicyDrawer] = useState(false);

  const { data: bootstrap, isLoading, isError } = useLeaveBootstrap(selectedYear);

  const summary = bootstrap?.summary;
  const weeklyStats = bootstrap?.weeklyStats ?? null;
  const monthlyStats = bootstrap?.monthlyStats ?? null;
  const consumedTypes = bootstrap?.consumedTypes ?? null;
  const balances = bootstrap?.balances ?? null;

  const pendingLeaves = summary?.pendingLeaves ?? [];
  const pendingConversions = summary?.pendingConversions ?? [];
  const pendingCompOffs = summary?.pendingCompOffs ?? [];
  const pendingCount = summary?.pendingCount ?? 0;
  const currentYear = summary?.currentYear ?? currentCalYear;
  const joinedYear = summary?.joinedYear ?? currentCalYear;

  useEffect(() => {
    if (isLoading) {
      showLoading();
      return () => hideLoading();
    }
    hideLoading();
    return undefined;
  }, [isLoading, showLoading, hideLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <>
      <style jsx global>{`
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-viewport,
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-container,
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-clipper,
        .leave-ag-grid.ag-theme-quartz .ag-body-viewport {
          min-height: 0 !important;
        }
        .leave-policy-content { line-height: 1.7; color: #344050; }
        .leave-policy-content h1,
        .leave-policy-content h2,
        .leave-policy-content h3 { font-weight: 600; margin-top: 1.25rem; margin-bottom: 0.5rem; }
        .leave-policy-content h2 { font-size: 1.1rem; }
        .leave-policy-content h3 { font-size: 1rem; color: #555; }
        .leave-policy-content p { margin-bottom: 0.65rem; }
        .leave-policy-content ul,
        .leave-policy-content ol { padding-left: 1.4rem; margin-bottom: 0.75rem; }
        .leave-policy-content li { margin-bottom: 0.3rem; }
        .leave-policy-content strong { color: #222; }
        .leave-policy-content hr { opacity: 0.15; margin: 1rem 0; }
      `}</style>

      <PageHeader
        title={t('leave.pageHeaderSummary')}
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: t('leave.pageHeaderSummary'), active: true },
        ]}
      />

      {isError && (
        <div className="alert alert-danger" role="alert">
          {t('leave.failedToLoadData')}
        </div>
      )}

      <PendingRequestsSection
        pendingLeaves={pendingLeaves}
        pendingConversions={pendingConversions}
        pendingCompOffs={pendingCompOffs}
        pendingCount={pendingCount}
        selectedYear={selectedYear}
        currentYear={currentYear}
        joinedYear={joinedYear}
        onYearChange={setSelectedYear}
        onPartialLeave={() => setShowPartialLeave(true)}
        onRequestLeave={() => setShowRequestLeave(true)}
        onConvertPartialLeave={() => setShowConvertDrawer(true)}
        onRequestCompOff={() => setShowCompOffDrawer(true)}
        onLeavePolicy={() => setShowPolicyDrawer(true)}
        onWorkFromHome={() => setShowWfhDrawer(true)}
      />

      {showPartialLeave && <PartialLeaveDrawer open={showPartialLeave} onClose={() => setShowPartialLeave(false)} />}

      {showRequestLeave && <RequestLeaveDrawer open={showRequestLeave} onClose={() => setShowRequestLeave(false)} year={selectedYear} />}

      {showConvertDrawer && <ConvertPartialLeaveDrawer open={showConvertDrawer} onClose={() => setShowConvertDrawer(false)} />}

      {showCompOffDrawer && <CompOffRequestDrawer open={showCompOffDrawer} onClose={() => setShowCompOffDrawer(false)} />}

      {showWfhDrawer && <WfhRequestDrawer open={showWfhDrawer} onClose={() => setShowWfhDrawer(false)} />}

      {showPolicyDrawer && <LeavePolicyDrawer open={showPolicyDrawer} onClose={() => setShowPolicyDrawer(false)} year={selectedYear} />}

      <LeaveStatsSection weekly={weeklyStats} monthly={monthlyStats} consumed={consumedTypes} loading={isLoading} />

      <LeaveBalancesSection cards={balances?.data ?? []} loading={isLoading} year={selectedYear} />

      <LeaveHistorySection year={selectedYear} />

      <LeaveConversionsSection year={selectedYear} />

      <CompOffSection year={selectedYear} />

      <WfhSection year={selectedYear} />
    </>
  );
}
