import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { useEwfOptInRequest } from './useEwfOptInRequest';
import { ewfAuthorizedRequest } from './request';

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

const safeNumber = (value?: number) => (typeof value === 'number' ? value : 0);

export function useEwfMyDashboard() {
  const router = useRouter();
  const [data, setData] = useState<EwfMyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const { requestLoading, requestOptIn } = useEwfOptInRequest();

  useEffect(() => {
    const load = async () => {
      try {
        const { response, result } = await ewfAuthorizedRequest<EwfMyData>(API_ENDPOINTS.EWF.MY_INDEX, {
          method: 'GET',
        });

        if (!response.ok || !result.success) {
          throw new Error(result.error || result.message || 'Failed to load EWF data.');
        }

        setData(result.data ?? {});
        setStatusMessage(result.message || '');

      } catch (fetchError) {
        const message = fetchError instanceof Error ? fetchError.message : 'Failed to load EWF data.';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    router.prefetch('/ewf/my/loan');
    load();
  }, [router]);

  const handleRequestOptIn = async () => {
    await requestOptIn((status) => {
      setData((prev) => ({
        ...(prev ?? {}),
        optInStatus: (status as 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED' | undefined) ?? 'OPT_IN_PENDING',
        canViewDashboard: false,
        canAccessLoans: false,
      }));
      setStatusMessage('Your opt-in request is pending for approval.');
    });
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'loan') {
      router.push('/ewf/my/loan');
    }
  };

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
    loading,
    error,
    statusMessage,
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
