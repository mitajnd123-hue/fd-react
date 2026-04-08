import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { decryptIfEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { QueryClient } from '@tanstack/react-query';
import type { TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';
import { getSummaryAuthHeaders } from '@/hooks/summary/summaryHookUtils';

export interface TeamSummaryPayload {
  type: string;
  month: string;
}

export type TeamSummaryResponse = {
  label?: string;
  offTodayEmployees?: TeamSummaryEmployee[];
  notInYetEmployees?: TeamSummaryEmployee[];
  directOrIndirectTeamEmployees?: TeamSummaryEmployee[];
  lateTimeCount?: number;
  onTimeCount?: number;
};

const API_PATH = API_ENDPOINTS.TEAM_SUMMARY.SUMMARY;
export const TEAM_SUMMARY_STALE_TIME_MS = 1000 * 60 * 5;
export const TEAM_SUMMARY_GC_TIME_MS = 1000 * 60 * 30;

export const teamSummaryQueryKey = (payload: TeamSummaryPayload) => ['team-summary', payload.type, payload.month] as const;

export const fetchTeamSummary = async (payload: TeamSummaryPayload): Promise<TeamSummaryResponse> => {
  const encryptedBody = encryptIfEnabled(payload);
  const response = await fetchWithAuthGuard(API_PATH, {
    method: 'POST',
    headers: getSummaryAuthHeaders(),
    body: JSON.stringify(encryptedBody),
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Failed to fetch team summary');

  const decrypted = decryptIfEnabled(result.data);
  return (decrypted?.summary || decrypted) as TeamSummaryResponse;
};

export const prefetchTeamSummary = (queryClient: QueryClient, payload: TeamSummaryPayload) => {
  const queryKey = teamSummaryQueryKey(payload);
  if (queryClient.getQueryState(queryKey)?.status === 'success') {
    return Promise.resolve();
  }

  return queryClient.prefetchQuery({
    queryKey,
    queryFn: () => fetchTeamSummary(payload),
    staleTime: TEAM_SUMMARY_STALE_TIME_MS,
  });
};

/**
 * Hook to fetch team summary data (query)
 */
export const useTeamSummary = (payload: TeamSummaryPayload) => {
  return useQuery<TeamSummaryResponse>({
    queryKey: teamSummaryQueryKey(payload),
    queryFn: () => fetchTeamSummary(payload),
    enabled: !!payload.type && !!payload.month,
    placeholderData: keepPreviousData,
    staleTime: TEAM_SUMMARY_STALE_TIME_MS,
    gcTime: TEAM_SUMMARY_GC_TIME_MS,
    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
