import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { useEwfOptInRequest } from './useEwfOptInRequest';
import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';

type EwfMyData = {
  employeeContribution?: number;
  totalMyContribution?: number;
  fundValue?: number;
  profitShare?: number;
  percent?: number;
  employerContribution?: number;
  loanOutstanding?: number;
  fundProfit?: number;
  profitPercentage?: number;
  activeMembers?: number;
  balance?: number;
  optInStatus?: 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED';
  canViewDashboard?: boolean;
  canAccessLoans?: boolean;
};

type QueryData = EwfMyData & { message?: string };

const safeNumber = (value?: number) => (typeof value === 'number' ? value : 0);

export function useEwfMyDashboard() {
  const router = useRouter();
  const { requestLoading, requestOptIn } = useEwfOptInRequest();

  // Pre-download the loan page JS in the background so tab navigation feels instant
  useEffect(() => {
    router.prefetch('/ewf/my/loan');
  }, [router]);

  const query = useQuery<QueryData>({
    queryKey: ['ewf-my-dashboard'],
    queryFn: async () => {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(API_ENDPOINTS.EWF.MY_INDEX, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Failed to load EWF data.');
      }

      const data = decryptIfEnabled(result.data) as EwfMyData;
      return { ...(data ?? {}), message: result.message };
    },
    staleTime: 1500,
    retry: 1,
  });

  const handleRequestOptIn = () => {
    // useEwfOptInRequest.onSuccess will call invalidateQueries(['ewf-my-dashboard'])
    // which auto-refetches this query and updates the UI with the new opt-in status
    requestOptIn();
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'loan') {
      router.push('/ewf/my/loan');
    }
  };

  const data = query.data ?? null;

  const totalMyContribution = safeNumber(data?.totalMyContribution);
  const employeeContribution = safeNumber(data?.employeeContribution);
  const profitShare = safeNumber(data?.profitShare);
  const percent = safeNumber(data?.percent);
  const fundValue = safeNumber(data?.fundValue);
  const fundProfit = safeNumber(data?.fundProfit);
  const employerContribution = safeNumber(data?.employerContribution);
  const loanOutstanding = safeNumber(data?.loanOutstanding);
  const balance = safeNumber(data?.balance);
  const activeMembers = safeNumber(data?.activeMembers);
  const profitPercentage = safeNumber(data?.profitPercentage);
  const eligibleLoanAmount = totalMyContribution * 30;
  const optInStatus = data?.optInStatus ?? 'OPT_IN_REQUIRED';
  const canViewDashboard = Boolean(data?.canViewDashboard ?? optInStatus === 'APPROVED');
  const canAccessLoans = Boolean(data?.canAccessLoans ?? optInStatus === 'APPROVED');

  return {
    loading: query.isLoading,
    error: query.error ? (query.error as Error).message : null,
    statusMessage: data?.message ?? '',
    optInStatus,
    canViewDashboard,
    canAccessLoans,
    requestLoading,
    handleRequestOptIn,
    handleTabChange,
    totalMyContribution,
    employeeContribution,
    profitShare,
    percent,
    fundValue,
    fundProfit,
    employerContribution,
    loanOutstanding,
    balance,
    activeMembers,
    profitPercentage,
    eligibleLoanAmount,
    totalFundValue: fundValue + fundProfit,
    percentClass: percent > 0 ? 'text-success' : percent < 0 ? 'text-danger' : 'text-muted',
  };
}
