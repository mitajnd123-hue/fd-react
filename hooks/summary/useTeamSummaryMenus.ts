import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { useQuery } from '@tanstack/react-query';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { getSummaryAuthHeaders } from '@/hooks/summary/summaryHookUtils';

export interface TeamSummaryMenu {
    id: string;
    name: string;
    type: string;
    label?: string;
}

const API_PATH = API_ENDPOINTS.TEAM_SUMMARY.GET_MENUS;

/**
 * Hook to fetch team summary menus
 */
export const useTeamSummaryMenus = () => {
    return useQuery<TeamSummaryMenu[]>({
        queryKey: ['team-summary-menus'],
        queryFn: async () => {
            const response = await fetchWithAuthGuard(API_PATH, {
                headers: getSummaryAuthHeaders(),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to fetch team summary menus');
            const decrypted = decryptIfEnabled(result.data);
            return decrypted?.menus || decrypted;
        },
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 30,
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
};
