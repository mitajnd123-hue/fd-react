import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';

// ---------------------------------------------------------------------------
// Comp-Off Requests table
// ---------------------------------------------------------------------------

export interface CompOffParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  status?: number[];
  'search[value]'?: string;
}

export interface CompOffRow {
  created_at: string;
  from_date: string;
  duration: string;
  status_label: string;
  status_class: string;
  reason: string;
  attendance_verified: string;
  rejection_reason: string;
  // Raw fields for edit pre-fill
  from_date_raw?: string;
  to_date_raw?: string;
  half_day?: number;
  session?: number | null;
  from_session?: number | null;
  to_session?: number | null;
  action_meta?: {
    type: 'comp_off';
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

export function useCompOffs(params: CompOffParams) {
  return useQuery<DataTableResponse<CompOffRow>>({
    queryKey: ['leave-comp-offs', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<CompOffRow>>(API_ENDPOINTS.LEAVE.COMP_OFFS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Comp-Off Request (submit)
// ---------------------------------------------------------------------------

export interface CompOffRequestPayload {
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export function useSaveCompOffRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CompOffRequestPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.COMP_OFF_REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit comp-off request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Cancel Comp-Off
// ---------------------------------------------------------------------------

export function useCancelCompOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (compOffId: number) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled({ id: compOffId });
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_COMP_OFF, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel comp-off request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Update Comp-Off (Edit)
// ---------------------------------------------------------------------------

export interface UpdateCompOffPayload {
  id: number;
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export function useUpdateCompOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateCompOffPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.UPDATE_COMP_OFF, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to update comp-off request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Comp-Off detail view (interface used by useRequestDetail)
// ---------------------------------------------------------------------------

export interface CompOffViewDetail {
  employee: { name: string; job_title: string; department: string; location: string; profile_pic: string | null };
  request_type: string;
  date_range: string;
  credit_days: string;
  requested_on: string;
  attendance_verified: boolean;
  attendance_summary: string | null;
  reason: string;
  rejection_reason: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}
