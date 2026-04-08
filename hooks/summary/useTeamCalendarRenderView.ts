'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useTeamCalendarView } from './useTeamCalendarView';
import { leaveTranslationKeys } from './teamCalendarUtils';

export function useTeamCalendarRenderView(type: string) {
  const t = useTranslations();
  const locale = useLocale();
  const employeesPerBatch = 5;
  const {
    goToPreviousMonth,
    goToNextMonth,
    prefetchPreviousMonth,
    prefetchNextMonth,
    year,
    monthIndex,
    totalDays,
    showCalendarRows,
    monthDayMap,
    employeeRows,
    isLoading,
    isFetching,
  } = useTeamCalendarView(type);

  const leaveLabelMap: Record<string, string> = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(leaveTranslationKeys).map(([leaveType, translationKey]) => [leaveType, t(translationKey)])
      ),
    [t]
  );

  const monthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(year, monthIndex, 1)),
    [locale, monthIndex, year]
  );

  const dayNamesShort = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(2024, 0, 7 + index)));
  }, [locale]);

  const dayNumbers = useMemo(
    () => Array.from({ length: totalDays }, (_, index) => index + 1),
    [totalDays]
  );

  const hasNoCalendarData = !isLoading && !showCalendarRows;
  const showInitialLoading = isLoading && !showCalendarRows;
  const shouldEnableEmployeeScroll = employeeRows.length > employeesPerBatch;
  const stateKey = `${type}:${year}-${monthIndex}:${employeeRows.length}`;
  const initialVisibleRowCount = employeeRows.length > employeesPerBatch ? employeesPerBatch + 1 : employeesPerBatch;

  const [rowsState, setRowsState] = useState(() => ({
    stateKey,
    visibleRowCount: initialVisibleRowCount,
    isLoadingMoreRows: false,
  }));
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const isStaleState = rowsState.stateKey !== stateKey;
  const visibleRowCount = isStaleState ? initialVisibleRowCount : rowsState.visibleRowCount;
  const isLoadingMoreRows = isStaleState ? false : rowsState.isLoadingMoreRows;

  const hasMoreRows = visibleRowCount < employeeRows.length;
  const visibleEmployeeRows = shouldEnableEmployeeScroll
    ? employeeRows.slice(0, visibleRowCount)
    : employeeRows;

  useEffect(() => {
    if (!shouldEnableEmployeeScroll) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const onScroll = () => {
      if (isLoadingMoreRows || !hasMoreRows) return;
      const reachedBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 8;
      if (!reachedBottom) return;

      setRowsState((prev) => ({
        stateKey,
        visibleRowCount: prev.stateKey === stateKey ? prev.visibleRowCount : initialVisibleRowCount,
        isLoadingMoreRows: true,
      }));

      window.setTimeout(() => {
        setRowsState((prev) => {
          const currentVisibleRows = prev.stateKey === stateKey ? prev.visibleRowCount : initialVisibleRowCount;

          return {
            stateKey,
            visibleRowCount: Math.min(currentVisibleRows + employeesPerBatch, employeeRows.length),
            isLoadingMoreRows: false,
          };
        });
      }, 280);
    };

    container.addEventListener('scroll', onScroll);
    return () => container.removeEventListener('scroll', onScroll);
  }, [employeeRows.length, employeesPerBatch, hasMoreRows, initialVisibleRowCount, isLoadingMoreRows, shouldEnableEmployeeScroll, stateKey]);

  return {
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
    isFetching,
    scrollContainerRef,
    goToPreviousMonth,
    goToNextMonth,
    prefetchPreviousMonth,
    prefetchNextMonth,
    monthDayMap,
  };
}
