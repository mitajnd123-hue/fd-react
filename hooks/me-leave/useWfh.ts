import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { encryptIfEnabled, isEncryptionEnabled, fetchLeaveTable, type DataTableResponse } from './leaveUtils';
import { getAccessToken } from '@/utils/auth';
import type { WfhParams, WfhRow, WfhRequestPayload } from './interface/wfhInterface';
export type { WfhParams, WfhRow, WfhRequestPayload };

export function useWfhRequests(params: WfhParams) {
  return useQuery<DataTableResponse<WfhRow>>({
    queryKey: ['leave-wfh-requests', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<WfhRow>>(API_ENDPOINTS.LEAVE.WFH_REQUESTS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// WFH Request (submit)
// ---------------------------------------------------------------------------

export function useSaveWfhRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: WfhRequestPayload) => {
      const token = getAccessToken() || '';
      const encryptedPayload = encryptIfEnabled(payload);
      const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;
      const response = await fetch(API_ENDPOINTS.LEAVE.WFH_REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit WFH request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-wfh-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}
