'use client';
import { useEffect } from 'react';
import { getAccessToken } from '@/utils/auth';
import type { TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

type SummaryEmployeeBucketsSource = {
  directOrIndirectTeamEmployees?: unknown;
  offTodayEmployees?: unknown;
  notInYetEmployees?: unknown;
} | null | undefined;

export const getSummaryAuthHeaders = () => {
  const token = getAccessToken() || '';
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const asSummaryEmployees = (value: unknown): TeamSummaryEmployee[] => {
  return Array.isArray(value) ? (value as TeamSummaryEmployee[]) : [];
};

export const getSummaryEmployeeBuckets = (summary: SummaryEmployeeBucketsSource) => {
  return {
    allEmployees: asSummaryEmployees(summary?.directOrIndirectTeamEmployees),
    employeesOffToday: asSummaryEmployees(summary?.offTodayEmployees),
    employeesNotInYet: asSummaryEmployees(summary?.notInYetEmployees),
  };
};

/**
 * Closes a modal/panel when the user presses Escape.
 * Pass `isOpen && canUseDOM` as `isOpen` when SSR safety is needed.
 */
export function useEscapeKey(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
}
