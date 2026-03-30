import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';

// ---------------------------------------------------------------------------
// Leave Conversions table
// ---------------------------------------------------------------------------

export interface LeaveConversionParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
}

export interface LeaveConversionRow {
  requested_date: string;
  from_leave_type_name: string;
  to_leave_type_name: string;
  leave_used: string;
  leave_credited: string;
  status_label: string;
  status_class: string;
  requested_by: string;
  approved_date: string;
  rejection_reason: string;
  action_meta?: {
    type: 'conversion';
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

export function useLeaveConversions(params: LeaveConversionParams) {
  return useQuery<DataTableResponse<LeaveConversionRow>>({
    queryKey: ['leave-conversions', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<LeaveConversionRow>>(API_ENDPOINTS.LEAVE.CONVERSIONS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Conversion Options
// ---------------------------------------------------------------------------

export interface ConversionOption {
  value: number;
  label: string;
}

export function useConversionOptions() {
  return useQuery<ConversionOption[]>({
    queryKey: ['leave-conversion-options'],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CONVERSION_OPTIONS, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch conversion options');
      const result = await response.json();
      return decryptIfEnabled(result.data) as ConversionOption[];
    },
    staleTime: 1000 * 60,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Convert Partial Leave
// ---------------------------------------------------------------------------

export interface ConvertPartialPayload {
  leave_used: number;
}

export function useConvertPartialLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ConvertPartialPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.CONVERT_PARTIAL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit conversion request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Cancel Conversion
// ---------------------------------------------------------------------------

export function useCancelConversion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversionId: number) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled({ id: conversionId });
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_CONVERSION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel conversion');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Conversion detail view (interface used by useRequestDetail)
// ---------------------------------------------------------------------------

export interface ConversionViewDetail {
  employee: { name: string; job_title: string; profile_pic: string | null };
  from_leave_type: string;
  to_leave_type: string;
  leave_used: number;
  leave_credited: number;
  requested_on: string;
  note: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}
