'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import TeamCalendar from '@/themes/nifty/components/view/summary/team/TeamCalendar';
import EmployeeModal from './EmployeeModal';
import OffTodayCard from './OffTodayCard';
import NotInYetCard from './NotInYetCard';
import StatusCards from './StatusCards';
import ReportsList from './ReportsList';
import TeamSummaryMenusTabs from './TeamSummaryMenusTabs';
import Alert from '@/themes/nifty/components/ui-element/Alert';
import { useTeamSummaryView } from '@/hooks/summary/useTeamSummaryView';

export default function TeamSummary() {
  const t = useTranslations();

  const breadcrumbs = [
    { label: <i className="pli-home" />, url: '/' },
    { label: t('followBack.my-team.title'), active: true },
  ];

  const {
    tab,
    setTab,
    reportTitle,
    menus,
    menusLoading,
    menusError,
    summaryLoading,
    summaryError,
    employeesOffToday,
    employeesNotInYet,
    reports,
    statusList,
    modalEmployee,
    modalAnchorEl,
    handleEmployeeClick,
    handleCloseModal,
  } = useTeamSummaryView();

  return (
    <div className="container-fluid px-0">
      <PageHeader title={t('followBack.my-team.title')} breadcrumbs={breadcrumbs} />
      <TeamSummaryMenusTabs menus={menus} tab={tab} setTab={setTab} menusLoading={menusLoading} menusError={menusError} />

      {summaryError ? (
        <Alert className="alert-danger mb-3 py-2 px-3 rounded-2 border">
          {t('followBack.my-team.failedToLoadTeamSummaryData')}
        </Alert>
      ) : null}

      <div className="row g-3 mb-2">
        <div className="col-md-6">
          <OffTodayCard
            employees={employeesOffToday}
            onEmployeeClick={handleEmployeeClick}
            loading={summaryLoading}
            type={tab}
          />
        </div>
        <div className="col-md-6">
          <NotInYetCard
            employees={employeesNotInYet}
            onEmployeeClick={handleEmployeeClick}
            loading={summaryLoading}
            type={tab}
          />
        </div>
      </div>

      <StatusCards statusList={statusList} loading={summaryLoading} />

      <div className="mb-4 mt-4">
        <TeamCalendar type={tab} />
      </div>

      <div className="mb-2 fw-bold fs-5">{reportTitle}</div>
      <ReportsList
        reports={reports}
        loading={summaryLoading}
        onEmployeeClick={handleEmployeeClick}
      />

      <EmployeeModal isOpen={!!modalEmployee} employee={modalEmployee} anchorEl={modalAnchorEl} onClose={handleCloseModal} />
    </div>
  );
}