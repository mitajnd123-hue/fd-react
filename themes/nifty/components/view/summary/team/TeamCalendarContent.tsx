'use client';

import React from 'react';
import { dateToYMD, getDayCellStyle, getDayIndicatorColor, getTooltipText, leaveTypeMap } from '../../../../../../hooks/summary/teamCalendarUtils';

type TranslateFn = (key: string) => string;

type TeamCalendarEmployeeRow = {
  key: string;
  fullName: string;
  photoUrl: string;
  onPhotoError: React.ReactEventHandler<HTMLImageElement>;
  dayMap: Record<string, string[]>;
};

type TeamCalendarContentProps = {
  t: TranslateFn;
  year: number;
  monthIndex: number;
  monthName: string;
  totalDays: number;
  dayNamesShort: string[];
  dayNumbers: number[];
  leaveLabelMap: Record<string, string>;
  hasNoCalendarData: boolean;
  showInitialLoading: boolean;
  visibleEmployeeRows: TeamCalendarEmployeeRow[];
  shouldEnableEmployeeScroll: boolean;
  isLoadingMoreRows: boolean;
  isFetching: boolean;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onPrefetchPreviousMonth?: () => void;
  onPrefetchNextMonth?: () => void;
  monthDayMap: Record<string, string[]>;
};

function TeamCalendarTable({
  t,
  year,
  monthIndex,
  monthName,
  totalDays,
  dayNamesShort,
  dayNumbers,
  leaveLabelMap,
  hasNoCalendarData,
  showInitialLoading,
  visibleEmployeeRows,
  shouldEnableEmployeeScroll,
  isLoadingMoreRows,
  scrollContainerRef,
  onPreviousMonth,
  onNextMonth,
  onPrefetchPreviousMonth,
  onPrefetchNextMonth,
  monthDayMap,
}: TeamCalendarContentProps) {
  return (
    <div className="summary-calendarWrap w-100 scrollbar-thin">
      <div
        ref={scrollContainerRef}
        className={shouldEnableEmployeeScroll
          ? 'summary-calendarScrollContainer overflow-y-scroll w-100 scrollbar-thin'
          : 'summary-calendarScrollContainer w-100'}
      >
        <table className="summary-calendarTable">
          <thead>
            <tr>
              <th className={`summary-calendarStickyCol summary-calendarNavCell${hasNoCalendarData ? ' summary-calendarNavCellNoData' : ''}`}>
                <div className="summary-calendarNav d-flex align-items-center gap-1">
                  <button
                    className="btn btn-sm btn-primary d-flex justify-content-center align-items-center rounded-3 summary-calendarMonthButton"
                    onClick={onPreviousMonth}
                    onMouseEnter={onPrefetchPreviousMonth}
                    onFocus={onPrefetchPreviousMonth}
                    type="button"
                    aria-label={t('common.previous')}
                  >
                    <span className="summary-calendarMonthIcon" aria-hidden="true">&lt;</span>
                  </button>
                  <span className="summary-calendarMonthLabel fw-bold text-nowrap">{monthName} {year}</span>
                  <button
                    className="btn btn-sm btn-primary d-flex justify-content-center align-items-center rounded-3 summary-calendarMonthButton"
                    onClick={onNextMonth}
                    onMouseEnter={onPrefetchNextMonth}
                    onFocus={onPrefetchNextMonth}
                    type="button"
                    aria-label={t('common.next')}
                  >
                    <span className="summary-calendarMonthIcon" aria-hidden="true">&gt;</span>
                  </button>
                </div>
              </th>

              {!hasNoCalendarData ? dayNumbers.map((day) => {
                const date = new Date(year, monthIndex, day);
                const ymd = dateToYMD(date);
                const types = monthDayMap[ymd] || [];
                const indicatorColor = getDayIndicatorColor(types);

                return (
                  <th key={ymd} className="summary-calendarHeader text-center">
                    <span>{dayNamesShort[date.getDay()]}</span>
                    {indicatorColor ? (
                      <div className="d-block rounded-circle mx-auto summary-calendarLeaveDot" style={{ backgroundColor: indicatorColor }}></div>
                    ) : (
                      <div className="summary-calendarSpacer"></div>
                    )}
                  </th>
                );
              }) : null}
            </tr>
          </thead>
          <tbody>
            {showInitialLoading ? (
              <tr>
                <td colSpan={hasNoCalendarData ? 1 : totalDays + 1}>
                  <div className="p-3 placeholder-glow" aria-hidden="true">
                    <span className="placeholder col-3 d-block mb-3"></span>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <span key={`calendar-skeleton-day-${idx}`} className="placeholder rounded-circle summary-calendarSelectedDay"></span>
                      ))}
                    </div>
                  </div>
                </td>
              </tr>
            ) : hasNoCalendarData ? (
              <tr>
                <td colSpan={1} className="summary-calendarNoDataCell">
                  <div className="alert alert-warning mb-2 mt-2 py-2 px-3 rounded-2 border">
                    {t('followBack.my-team.nobodyOnLeaveSelectedMonth')}
                  </div>
                </td>
              </tr>
            ) : (
              visibleEmployeeRows.map((row) => {
                const { key, fullName, photoUrl, onPhotoError, dayMap } = row;

                return (
                  <tr key={key} className="summary-calendarRow">
                    <td className="summary-calendarStickyCol summary-calendarEmployeeHeader">
                      <div className="d-flex align-items-center gap-2">
                        <div className="flex-shrink-0">
                          <img
                            className="profile-picture avatar avatar-md rounded-circle border border-light-subtle object-fit-cover"
                            src={photoUrl}
                            alt={fullName}
                            width={40}
                            height={40}
                            onError={onPhotoError}
                          />
                        </div>
                        <div className="employee-details">
                          <p className="title mb-0 fw-semibold summary-calendarEmployeeName" title={fullName}>{fullName}</p>
                        </div>
                      </div>
                    </td>

                    {dayNumbers.map((day) => {
                      const date = new Date(year, monthIndex, day);
                      const ymd = dateToYMD(date);
                      const types = dayMap[ymd] || [];
                      const tooltipText = getTooltipText(types, leaveLabelMap, t);
                      const cellStyle = getDayCellStyle(types);

                      return (
                        <td
                          key={`${fullName}-${ymd}`}
                          className="summary-calendarDateCell text-center"
                          data-tooltip={types.length > 0 ? tooltipText : undefined}
                        >
                          {types.length === 0 ? (
                            <span className="nonselected">{day}</span>
                          ) : (
                            <span className="selected summary-calendarSelectedDay" style={cellStyle}>
                              {day}
                              {types.length > 1 ? (
                                <span className="multiple-indicator-dot summary-calendarMultipleDot"></span>
                              ) : null}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        {shouldEnableEmployeeScroll && isLoadingMoreRows ? (
          <div className="summary-calendarLoadingGradient d-flex align-items-center px-3 placeholder-glow" aria-hidden="true">
            <span className="placeholder col-2 me-2"></span>
            <span className="placeholder col-3"></span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TeamCalendarLegend({
  t,
  leaveLabelMap,
  hasNoCalendarData,
  isFetching,
}: Pick<TeamCalendarContentProps, 't' | 'leaveLabelMap' | 'hasNoCalendarData' | 'isFetching'>) {
  if (hasNoCalendarData) return null;

  return (
    <div className="summary-calendarLegend d-flex justify-content-end pt-3 flex-wrap gap-3" id="legend">
      {isFetching ? <span className="placeholder-glow me-2" aria-hidden="true"><span className="placeholder d-inline-block col-2 py-1"></span></span> : null}
      {Object.entries(leaveTypeMap)
        .filter(([, info]) => !!info.label)
        .map(([key, info]) => (
          <div key={key} className="d-flex pe-1 align-items-center">
            <div className="rounded-circle me-2 mb-2 summary-calendarLegendDot" style={{ backgroundColor: info.color }}></div>
            <label className="text-center mb-2">{leaveLabelMap[key] || info.label}</label>
          </div>
        ))}

      <div className="d-flex pe-1 align-items-center">
        <div className="rounded-circle me-2 mb-2 summary-calendarLegendDot" style={{ backgroundColor: '#3b82f6' }}></div>
        <label className="text-center mb-2">{t('followBack.my-team.someoneOnLeave')}</label>
      </div>

      <div className="d-flex pe-1 align-items-center">
        <div className="rounded-circle me-2 mb-2 summary-calendarLegendDot" style={{ backgroundColor: '#ef4444' }}></div>
        <label className="text-center mb-2">{t('followBack.my-team.multipleLeaveInDay')}</label>
      </div>
    </div>
  );
}

export default function TeamCalendarContent(props: TeamCalendarContentProps) {
  return (
    <>
      <TeamCalendarTable {...props} />
      <TeamCalendarLegend
        t={props.t}
        leaveLabelMap={props.leaveLabelMap}
        hasNoCalendarData={props.hasNoCalendarData}
        isFetching={props.isFetching}
      />
    </>
  );
}