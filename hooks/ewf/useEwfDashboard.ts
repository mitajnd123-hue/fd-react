import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { EwfDashboardData } from './interface/ewfDashboardInterface';

export const useEwfDashboard = () => {
  return useQuery({
    queryKey: ['ewf-dashboard'],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const response = await fetchWithAuthGuard(API_ENDPOINTS.EWF.DASHBOARD, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch EWF dashboard data');
      }

      const result = await response.json();
      return decryptIfEnabled(result.data) as EwfDashboardData;
    },
    staleTime: 1000 * 60,
    retry: 1,
  });
};
