import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';

// ---------------------------------------------------------------------------
// Leave Policies
// ---------------------------------------------------------------------------

export interface LeavePolicyItem {
  id: number;
  title: string;
  leave_type_id: number;
  content: string;
}

export interface LeavePoliciesResponse {
  year: number;
  policies: LeavePolicyItem[];
}

export function useLeavePolicies(year?: number) {
  return useQuery<LeavePoliciesResponse>({
    queryKey: ['leave-policies', year],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const url = year ? `${API_ENDPOINTS.LEAVE.POLICIES}?year=${year}` : API_ENDPOINTS.LEAVE.POLICIES;
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Failed to fetch leave policies');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeavePoliciesResponse;
    },
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave Balance History
// ---------------------------------------------------------------------------

export interface LeaveBalanceHistoryRow {
  transaction_date: string;
  transaction_date_iso: string;
  change: number;
  balance: number;
  reason: string;
}

export interface LeaveBalanceHistoryResponse {
  leave_id: number;
  year: number;
  rows: LeaveBalanceHistoryRow[];
}

export function useLeaveBalanceHistory(leaveId?: number, year?: number, enabled = true) {
  return useQuery<LeaveBalanceHistoryResponse>({
    queryKey: ['leave-balance-history', leaveId, year],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const qs = new URLSearchParams();
      if (leaveId) qs.set('leave_id', String(leaveId));
      if (year) qs.set('year', String(year));
      const response = await fetch(`${API_ENDPOINTS.LEAVE.BALANCE_HISTORY}?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch leave balance history');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeaveBalanceHistoryResponse;
    },
    enabled: Boolean(leaveId) && enabled,
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave Type Policy
// ---------------------------------------------------------------------------

export interface LeaveTypePolicyResponse {
  leave_id: number;
  year: number;
  policy: LeavePolicyItem | null;
}

export function useLeaveTypePolicy(leaveId?: number, year?: number, enabled = true) {
  return useQuery<LeaveTypePolicyResponse>({
    queryKey: ['leave-type-policy', leaveId, year],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const qs = new URLSearchParams();
      if (leaveId) qs.set('leave_id', String(leaveId));
      if (year) qs.set('year', String(year));
      const response = await fetch(`${API_ENDPOINTS.LEAVE.LEAVE_POLICY}?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch leave policy');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeaveTypePolicyResponse;
    },
    enabled: Boolean(leaveId) && enabled,
    staleTime: 1000 * 60,
    retry: 1,
  });
}
