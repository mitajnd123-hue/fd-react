'use client';
import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { prefetchTeamSummary, useTeamSummary } from '@/hooks/summary/useTeamSummary';
import { getSummaryEmployeeBuckets } from '@/hooks/summary/summaryHookUtils';
import { allowedTypes, dateToYMD } from './teamCalendarUtils';
import {
  getMonthStartString,
  getTeamEmployeeAvatar,
  getTeamDefaultAvatarByGender,
  getTeamEmployeeName,
  type TeamSummaryEmployee,
  type TeamSummaryLeave,
} from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

function pad(num: number) {
  return num < 10 ? `0${num}` : `${num}`;
}

function parseYMD(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function createMonthDayMap(year: number, monthIndex: number, totalDays: number) {
  const map: Record<string, string[]> = {};
  for (let day = 1; day <= totalDays; day++) {
    map[`${year}-${pad(monthIndex + 1)}-${pad(day)}`] = [];
  }
  return map;
}

function appendLeaveTypesToMap(map: Record<string, string[]>, leaves: TeamSummaryLeave[]) {
  leaves.forEach((leave) => {
    const start = parseYMD(leave.start);
    const end = parseYMD(leave.end);

    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const ymd = dateToYMD(date);
      if (map[ymd]) {
        map[ymd].push(leave.type);
      }
    }
  });
}

function buildEmployeeDayMap(employee: TeamSummaryEmployee, year: number, monthIndex: number, totalDays: number) {
  const dayMap = createMonthDayMap(year, monthIndex, totalDays);
  appendLeaveTypesToMap(dayMap, employee.leaves || []);

  return dayMap;
}

function normalizeCalendarAvatarUrl(url: string) {
  return url.replace(/\/assets(?=no-user-(male|female)\.(png|jpe?g))/i, '/assets/');
}

function applyAvatarFallback(event: SyntheticEvent<HTMLImageElement>, fallbackPhotoUrl: string) {
  const target = event.currentTarget;
  if (target.dataset.fallbackApplied === '1') return;
  target.dataset.fallbackApplied = '1';
  target.src = fallbackPhotoUrl;
}

export function useTeamCalendarView(type: string) {
  const queryClient = useQueryClient();
  const [current, setCurrent] = useState(new Date());
  const month = getMonthStartString(current);

  const { data: calendarSummary, isLoading, isFetching } = useTeamSummary({ type, month });
  const employees = useMemo(() => getSummaryEmployeeBuckets(calendarSummary).allEmployees, [calendarSummary]);

  const year = current.getFullYear();
  const monthIndex = current.getMonth();
  const totalDays = daysInMonth(year, monthIndex);

  const employeesWithLeaves = useMemo(
    () =>
      employees.filter((employee) =>
        (employee.leaves || []).some((leave) => allowedTypes.includes(leave.type))
      ),
    [employees]
  );

  const monthDayMap = useMemo(() => {
    const map = createMonthDayMap(year, monthIndex, totalDays);

    employeesWithLeaves.forEach((employee) => {
      appendLeaveTypesToMap(map, employee.leaves || []);
    });

    return map;
  }, [employeesWithLeaves, monthIndex, totalDays, year]);

  const employeeRows = useMemo(
    () =>
      employeesWithLeaves.map((employee, index) => ({
        key: `${getTeamEmployeeName(employee)}-${index}`,
        fullName: getTeamEmployeeName(employee),
        photoUrl: normalizeCalendarAvatarUrl(getTeamEmployeeAvatar(employee)),
        onPhotoError: (event: SyntheticEvent<HTMLImageElement>) => {
          applyAvatarFallback(event, normalizeCalendarAvatarUrl(getTeamDefaultAvatarByGender(employee.gender)));
        },
        dayMap: buildEmployeeDayMap(employee, year, monthIndex, totalDays),
      })),
    [employeesWithLeaves, year, monthIndex, totalDays]
  );

  const showCalendarRows = employeeRows.length > 0;

  const prefetchMonthOffset = (monthOffset: number) => {
    if (!type) return;
    const targetDate = new Date(year, monthIndex + monthOffset, 1);
    const targetMonth = getMonthStartString(targetDate);
    void prefetchTeamSummary(queryClient, { type, month: targetMonth });
  };

  const prefetchAdjacentMonths = (baseYear: number, baseMonthIndex: number) => {
    if (!type) return;

    const monthsToPrefetch = [-2, -1, 1, 2];
    monthsToPrefetch.forEach((offset) => {
      const targetDate = new Date(baseYear, baseMonthIndex + offset, 1);
      const targetMonth = getMonthStartString(targetDate);
      void prefetchTeamSummary(queryClient, { type, month: targetMonth });
    });
  };

  const navigateMonth = (monthOffset: number) => {
    if (!type) return;

    const nextDate = new Date(year, monthIndex + monthOffset, 1);
    const targetMonth = getMonthStartString(nextDate);
    void prefetchTeamSummary(queryClient, { type, month: targetMonth });

    setCurrent(nextDate);

    // Prime additional neighbors for fast repeated next/previous navigation.
    prefetchAdjacentMonths(nextDate.getFullYear(), nextDate.getMonth());
  };

  const goToPreviousMonth = () => navigateMonth(-1);
  const goToNextMonth = () => navigateMonth(1);

  useEffect(() => {
    if (!type) return;
    prefetchAdjacentMonths(year, monthIndex);
  }, [monthIndex, queryClient, type, year]);

  return {
    goToPreviousMonth,
    goToNextMonth,
    prefetchPreviousMonth: () => prefetchMonthOffset(-1),
    prefetchNextMonth: () => prefetchMonthOffset(1),
    year,
    monthIndex,
    totalDays,
    showCalendarRows,
    monthDayMap,
    employeeRows,
    isLoading,
    isFetching,
  };
}
