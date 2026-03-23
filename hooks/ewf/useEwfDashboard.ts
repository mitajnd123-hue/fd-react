import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';

export interface EwfTrendRow {
  month: string;
  credit: number;
  debit: number;
}

export interface EwfDashboardData {
  activeMembers: number;
  employeeContribution: number;
  employerContribution: number;
  loanOutstanding: number;
  fundValue: number;
  fundProfit: number;
  profitPercentage: number;
  balance: number;
  monthlyTrend: EwfTrendRow[];
}

export const useEwfDashboard = () => {
  return useQuery({
    queryKey: ['ewf-dashboard'],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.EWF.DASHBOARD, {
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
