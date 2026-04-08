'use client';
import type React from 'react';

type LeaveMapInfo = { color: string; label?: string; tooltip?: string; fullDay?: boolean };

const PAID_COLOR = '#66c2cc';
const UNPAID_COLOR = '#bdb7a4';
const DEFAULT_LEAVE_COLOR = '#ef5350';

const halfDayLeaveEntries: Record<string, LeaveMapInfo> = {
  'paid-first-half': { color: PAID_COLOR, tooltip: 'Paid Leave - 1st half', fullDay: false },
  'paid-second-half': { color: PAID_COLOR, tooltip: 'Paid Leave - 2nd half', fullDay: false },
  'unpaid-first-half': { color: UNPAID_COLOR, tooltip: 'Unpaid Leave - 1st half', fullDay: false },
  'unpaid-second-half': { color: UNPAID_COLOR, tooltip: 'Unpaid Leave - 2nd half', fullDay: false },
};

const splitDayLeaveEntries: Record<string, LeaveMapInfo> = {
  'paid-unpaid': { color: '#9bc4ff', tooltip: 'Paid Leave - 1st half Unpaid Leave - 2nd half', fullDay: false },
  'unpaid-paid': { color: '#9bc4ff', tooltip: 'Unpaid Leave - 1st half Paid Leave - 2nd half', fullDay: false },
};

const halfDayDirections: Record<string, 'to right' | 'to left'> = {
  'paid-first-half': 'to right',
  'unpaid-first-half': 'to right',
  'paid-second-half': 'to left',
  'unpaid-second-half': 'to left',
};

const splitDayColorPairs: Record<string, [string, string]> = {
  'paid-unpaid': [PAID_COLOR, UNPAID_COLOR],
  'unpaid-paid': [UNPAID_COLOR, PAID_COLOR],
};

export const leaveTypeMap: Record<string, LeaveMapInfo> = {
  wfh: { color: '#7e57c2', label: 'Work from home' },
  'on-duty': { color: '#d81b60', label: 'On duty' },
  paid: { color: PAID_COLOR, label: 'Paid Leave' },
  unpaid: { color: UNPAID_COLOR, label: 'Unpaid Leave' },
  'no-attendance': { color: DEFAULT_LEAVE_COLOR, label: 'Leave due to No Attendance' },
  'week-off': { color: '#f4b740', label: 'Weekly off' },
  holiday: { color: '#7cb342', label: 'Holiday', fullDay: false },
  ...splitDayLeaveEntries,
  ...halfDayLeaveEntries,
};

export const allowedTypes = [
  'paid',
  'unpaid',
  'paid-unpaid',
  'unpaid-paid',
  'paid-first-half',
  'paid-second-half',
  'unpaid-first-half',
  'unpaid-second-half',
];

const allowedTypesSet = new Set(allowedTypes);

export const leaveTranslationKeys: Record<string, string> = {
  wfh: 'followBack.my-team.workFromHome',
  'on-duty': 'followBack.my-team.onDuty',
  paid: 'followBack.my-team.paidLeave',
  unpaid: 'followBack.my-team.unpaidLeave',
  'no-attendance': 'followBack.my-team.leaveDueToNoAttendance',
  'week-off': 'followBack.my-team.weeklyOff',
  holiday: 'followBack.my-team.holiday',
  'paid-unpaid': 'followBack.my-team.paidFirstHalfUnpaidSecondHalf',
  'unpaid-paid': 'followBack.my-team.unpaidFirstHalfPaidSecondHalf',
  'paid-first-half': 'followBack.my-team.paidLeaveFirstHalf',
  'paid-second-half': 'followBack.my-team.paidLeaveSecondHalf',
  'unpaid-first-half': 'followBack.my-team.unpaidLeaveFirstHalf',
  'unpaid-second-half': 'followBack.my-team.unpaidLeaveSecondHalf',
};

export function getDayCellStyle(types: string[]): React.CSSProperties {
  if (types.length === 0) return {};

  const primary = types[0];
  const color = leaveTypeMap[primary]?.color || DEFAULT_LEAVE_COLOR;
  const halfDayDirection = halfDayDirections[primary];

  if (halfDayDirection) {
    return {
      background: `linear-gradient(${halfDayDirection}, ${color} 50%, #fff 50%)`,
      color: '#374151',
      border: `1.5px solid ${color}`,
    };
  }

  const splitDayColors = splitDayColorPairs[primary];
  if (splitDayColors) {
    return { background: `linear-gradient(to right, ${splitDayColors[0]} 50%, ${splitDayColors[1]} 50%)`, color: '#fff' };
  }

  return { backgroundColor: color, color: '#fff' };
}

export function getDayIndicatorColor(types: string[]) {
  const paidUnpaidTypes = types.filter((leaveType) => allowedTypesSet.has(leaveType));
  if (paidUnpaidTypes.length > 1) return '#ef4444';
  if (paidUnpaidTypes.length === 1) return '#3b82f6';
  return null;
}

export function getTooltipText(
  types: string[],
  leaveLabelMap: Record<string, string>,
  t: (key: string) => string
) {
  if (types.length === 0) return '';

  return types
    .map((leaveType) => {
      const leaveInfo = leaveTypeMap[leaveType] || {};
      const text = leaveLabelMap[leaveType] || leaveInfo.tooltip || leaveInfo.label || leaveType;
      const isFullDay = leaveInfo.fullDay !== false;
      return isFullDay ? `${text} - ${t('followBack.my-team.fullDay')}` : text;
    })
    .join('\n');
}

function pad(num: number) {
  return num < 10 ? `0${num}` : `${num}`;
}

export function dateToYMD(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
