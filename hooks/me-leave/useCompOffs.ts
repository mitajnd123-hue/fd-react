import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';
import type { CompOffParams, CompOffRow, CompOffRequestPayload, UpdateCompOffPayload, CompOffViewDetail } from './interface/compOffInterface';
export type { CompOffParams, CompOffRow, CompOffRequestPayload, UpdateCompOffPayload, CompOffViewDetail };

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
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Update Comp-Off (Edit)
// ---------------------------------------------------------------------------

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
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['request-view-detail'] });
    },
  });
}


