import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import type { LeaveBootstrapData, LeaveType } from '@/hooks/me-leave/interface/leaveInterface';
import { fetchLeave, type BlockedDate } from './leaveUtils';

export function useLeaveBootstrap(year?: number) {
  return useQuery<LeaveBootstrapData>({
    queryKey: ['leave-dashboard', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    staleTime: 1000 * 60,
    retry: 1,
  });
}

export function useLeaveTypes(year?: number) {
  return useQuery<LeaveBootstrapData, Error, { data: LeaveType[]; year: number }>({
    queryKey: ['leave-dashboard', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    select: (data) => data.leaveTypes,
    staleTime: 1000 * 60,
    retry: 1,
  });
}

export function useBlockedDates(year?: number) {
  return useQuery<LeaveBootstrapData, Error, BlockedDate[]>({
    queryKey: ['leave-blocked-dates', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    select: (data) => data.blockedDates,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });
}
