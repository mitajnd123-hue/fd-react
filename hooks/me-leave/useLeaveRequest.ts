import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, handleUnauthorized, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';

// ---------------------------------------------------------------------------
// Partial Day
// ---------------------------------------------------------------------------

export interface PartialDayPayload {
  from_date: string;
  partial_type: 'late' | 'early' | 'intervening';
  comment: string;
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
    },
  });
}

// ---------------------------------------------------------------------------
// Leave Request (submit)
// ---------------------------------------------------------------------------

export interface LeaveRequestPayload {
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason?: string;
  duration_type?: string;
  per_day_data?: string;
  length_days?: number;
}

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

export interface LeaveHistoryParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
  'search[value]'?: string;
  'order[0][column]'?: number;
  'order[0][dir]'?: 'asc' | 'desc';
}

export interface LeaveHistoryRow {
  leave_date: string;
  leave_type: string;
  status: string;
  requested_by: string;
  applied_on: string;
  leave_note: string;
  rejection_reason: string;
  action_meta?: {
    type: 'leave';
    id: number;
    status: number;
    can_view: boolean;
    can_edit: boolean;
    can_cancel: boolean;
    view_url: string;
    edit_url?: string | null;
    cancel_url?: string | null;
  };
  actions: string;
}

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

export interface CancelLeavePayload {
  leave_id: number;
  comment?: string;
}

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
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel leave request');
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

export interface UpdateLeavePayload {
  leave_id: number;
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason: string;
  duration_type: string;
  per_day_data: string;
  length_days: number;
}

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
      if (!response.ok) throw new Error(result?.message ?? 'Failed to update leave request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-view-detail'] });
    },
  });
}
