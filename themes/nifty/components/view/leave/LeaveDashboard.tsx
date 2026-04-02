'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { useTranslations } from 'next-intl';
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

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

ModuleRegistry.registerModules([AllCommunityModule]);

export default function LeaveDashboard() {
  const t = useTranslations();
  const currentCalYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentCalYear);
  const [showPartialLeave, setShowPartialLeave] = useState(false);
  const [showRequestLeave, setShowRequestLeave] = useState(false);
  const [showConvertDrawer, setShowConvertDrawer] = useState(false);
  const [showCompOffDrawer, setShowCompOffDrawer] = useState(false);
  const [showWfhDrawer, setShowWfhDrawer] = useState(false);
  const [showPolicyDrawer, setShowPolicyDrawer] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [conversionsLoading, setConversionsLoading] = useState(true);
  const [compOffLoading, setCompOffLoading] = useState(true);
  const [wfhLoading, setWfhLoading] = useState(true);
  const [pageReady, setPageReady] = useState(false);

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

  const allDataLoaded = useMemo(
    () => !isLoading && !historyLoading && !conversionsLoading && !compOffLoading && !wfhLoading,
    [isLoading, historyLoading, conversionsLoading, compOffLoading, wfhLoading]
  );

  useEffect(() => {
    if (!allDataLoaded) {
      setPageReady(false);
      return;
    }
    const id = window.requestAnimationFrame(() => setPageReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [allDataLoaded]);

  return (
    <>
      <style jsx global>{`
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-viewport,
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-container,
        .leave-ag-grid.ag-theme-quartz .ag-center-cols-clipper,
        .leave-ag-grid.ag-theme-quartz .ag-body-viewport {
          min-height: 0 !important;
        }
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

      {!isLoading && (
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
      )}

      {isLoading && <div className="text-muted py-4">{t('leave.loadingLeaveData')}</div>}

      {showPartialLeave && <PartialLeaveDrawer open={showPartialLeave} onClose={() => setShowPartialLeave(false)} />}

      {showRequestLeave && <RequestLeaveDrawer open={showRequestLeave} onClose={() => setShowRequestLeave(false)} year={selectedYear} />}

      {showConvertDrawer && <ConvertPartialLeaveDrawer open={showConvertDrawer} onClose={() => setShowConvertDrawer(false)} />}

      {showCompOffDrawer && <CompOffRequestDrawer open={showCompOffDrawer} onClose={() => setShowCompOffDrawer(false)} />}

      {showWfhDrawer && <WfhRequestDrawer open={showWfhDrawer} onClose={() => setShowWfhDrawer(false)} />}

      {showPolicyDrawer && <LeavePolicyDrawer open={showPolicyDrawer} onClose={() => setShowPolicyDrawer(false)} year={selectedYear} />}

      <LeaveStatsSection weekly={weeklyStats} monthly={monthlyStats} consumed={consumedTypes} loading={isLoading} />

      <LeaveBalancesSection cards={balances?.data ?? []} loading={isLoading} year={selectedYear} />

      <LeaveHistorySection year={selectedYear} onLoadingChange={setHistoryLoading} />

      <LeaveConversionsSection year={selectedYear} onLoadingChange={setConversionsLoading} />

      <CompOffSection year={selectedYear} onLoadingChange={setCompOffLoading} />

      <WfhSection year={selectedYear} onLoadingChange={setWfhLoading} />

      {!pageReady && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center"
          style={{ backgroundColor: 'rgba(255,255,255,0.92)', zIndex: 2000 }}
        >
          <div className="spinner-border text-primary" role="status" aria-hidden="true" />
          <div className="text-muted mt-3">{t('leave.loadingDashboard')}</div>
        </div>
      )}
    </>
  );
}
