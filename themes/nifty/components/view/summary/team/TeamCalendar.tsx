'use client';

import React from 'react';
import { useTeamCalendarRenderView } from '../../../../../../hooks/summary/useTeamCalendarRenderView';
import TeamCalendarContent from './TeamCalendarContent';

export default function TeamCalendar({ type }: { type: string }) {
  const calendarView = useTeamCalendarRenderView(type);

  return (
    <>
      <h4 className="mt-2 mb-2">{calendarView.t('followBack.my-team.teamCalendar')}</h4>

      <div className="card clear-margin teamSummeryCalendar shadow-sm border-0 overflow-hidden">
        <div className="card-body p-2 p-sm-3">
          <TeamCalendarContent
            t={calendarView.t}
            year={calendarView.year}
            monthIndex={calendarView.monthIndex}
            monthName={calendarView.monthName}
            totalDays={calendarView.totalDays}
            dayNamesShort={calendarView.dayNamesShort}
            dayNumbers={calendarView.dayNumbers}
            leaveLabelMap={calendarView.leaveLabelMap}
            hasNoCalendarData={calendarView.hasNoCalendarData}
            showInitialLoading={calendarView.showInitialLoading}
            visibleEmployeeRows={calendarView.visibleEmployeeRows}
            shouldEnableEmployeeScroll={calendarView.shouldEnableEmployeeScroll}
            isLoadingMoreRows={calendarView.isLoadingMoreRows}
            isFetching={calendarView.isFetching}
            scrollContainerRef={calendarView.scrollContainerRef}
            onPreviousMonth={calendarView.goToPreviousMonth}
            onNextMonth={calendarView.goToNextMonth}
            onPrefetchPreviousMonth={calendarView.prefetchPreviousMonth}
            onPrefetchNextMonth={calendarView.prefetchNextMonth}
            monthDayMap={calendarView.monthDayMap}
          />
        </div>
        <div className="attendanceFooterBlue"></div>
      </div>
    </>
  );
}
