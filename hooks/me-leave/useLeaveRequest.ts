import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, handleUnauthorized, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';
import type { PartialDayPayload, LeaveRequestPayload, LeaveHistoryParams, LeaveHistoryRow, CancelLeavePayload, UpdateLeavePayload } from './interface/leaveRequestInterface';
export type { PartialDayPayload, LeaveRequestPayload, LeaveHistoryParams, LeaveHistoryRow, CancelLeavePayload, UpdateLeavePayload };

export interface UpdatePartialDayPayload {
  leave_id: number;
  from_date: string;
  partial_type: 'late' | 'early' | 'intervening';
  comment?: string;
  late_minutes?: number;
  early_minutes?: number;
  intervening_minutes?: number;
  intervening_start_time?: string;
  intervening_end_time?: string;
}

export function useSavePartialDay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PartialDayPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;

      const response = await fetch(API_ENDPOINTS.LEAVE.PARTIAL_DAY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          return handleUnauthorized();
        }
        throw new Error(result?.message ?? 'Failed to submit partial leave');
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Partial-Day Leave Update (edit existing pending partial leave)
// ---------------------------------------------------------------------------

export function useUpdatePartialDay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdatePartialDayPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;

      const response = await fetch(API_ENDPOINTS.LEAVE.PARTIAL_DAY_UPDATE, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      let result: Record<string, unknown> = {};
      try {
        result = await response.json();
      } catch {
        if (!response.ok) {
          throw new Error(`Server error (${response.status})`);
        }
      }

      if (!response.ok) {
        if (response.status === 401) {
          return handleUnauthorized();
        }
        throw new Error((result?.message as string) ?? 'Failed to update partial leave');
      }

      return result;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['request-view-detail', 'leave', variables.leave_id] });
    },
  });
}

// ---------------------------------------------------------------------------
// Leave Request (submit)
// ---------------------------------------------------------------------------

export function useSaveLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LeaveRequestPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          return handleUnauthorized();
        }
        throw new Error(result?.message ?? 'Failed to submit leave request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Leave History table
// ---------------------------------------------------------------------------

export function useLeaveHistory(params: LeaveHistoryParams) {
  return useQuery<DataTableResponse<LeaveHistoryRow>>({
    queryKey: ['leave-history', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<LeaveHistoryRow>>(API_ENDPOINTS.LEAVE.HISTORY, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Cancel Leave
// ---------------------------------------------------------------------------

export function useCancelLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CancelLeavePayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_LEAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) return handleUnauthorized();
        throw new Error(result?.message ?? 'Failed to cancel leave request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Update Leave
// ---------------------------------------------------------------------------

export function useUpdateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateLeavePayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.UPDATE_LEAVE, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) return handleUnauthorized();
        throw new Error(result?.message ?? 'Failed to update leave request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['request-view-detail'] });
    },
  });
}
