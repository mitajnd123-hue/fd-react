import React, { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import type { Loan, LoanApiResponse, LoanSummary, LoanRequestFormData } from '@/themes/nifty/components/view/me/ewf/loan/columns';
import { formatCurrencyINR } from '@/utils/formatters';
import { useTranslations } from 'next-intl';
import { notification_alert } from '@/utils/notifications';
import { useEwfOptInRequest } from './useEwfOptInRequest';
import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

type LoanQueryData = {
  optInStatus: 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED';
  canAccessLoans: boolean;
  summary: LoanSummary | null;
  loans: Loan[];
  statusMessage: string;
};

const EMPTY_FORM: LoanRequestFormData = {
  loan_type: 'EWF Loan',
  loan_amount: '',
  total_emi_terms: '',
  disbursal_mode: 'Payroll',
  disbursal_date: '',
  emi_start_date: '',
  rate_of_interest: '6',
};

const toMonthFirst = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;

export function useEwfMyLoan() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const [activeSubTab, setActiveSubTab] = useState('outstanding');
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [formData, setFormData] = useState<LoanRequestFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const { requestLoading, requestOptIn } = useEwfOptInRequest();

  // Stable reset function â€” only uses setState which are always stable refs
  const closeLoanModal = useCallback(() => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setShowLoanModal(false);
  }, []);

  // queryKey includes activeSubTab so changing the sub-tab automatically triggers a new fetch
  const query = useQuery<LoanQueryData>({
    queryKey: ['ewf-my-loan', activeSubTab],
    queryFn: async () => {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_ENDPOINTS.EWF.MY_LOAN}?tab=${activeSubTab}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Failed to load loan data.');
      }

      const data = decryptIfEnabled(result.data) as LoanApiResponse['data'];
      const resolvedStatus = (data as any)?.optInStatus as 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED' | undefined;
      const resolvedAccess = Boolean((data as any)?.canAccessLoans ?? resolvedStatus === 'APPROVED');

      return {
        optInStatus: resolvedStatus ?? 'OPT_IN_REQUIRED',
        canAccessLoans: resolvedAccess,
        summary: data?.summary ?? null,
        loans: data?.loans ?? [],
        statusMessage: result.message ?? '',
      };
    },
    staleTime: 1500,
    retry: 1,
  });

  const submitMutation = useMutation<{ message?: string }, Error, LoanRequestFormData>({
    mutationFn: async (payload) => {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const encryptionEnabled = isEncryptionEnabled();
      const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;
      const requestBody = encryptionEnabled ? { payload: encryptedPayload } : payload;

      const response = await fetch(API_ENDPOINTS.EWF.MY_LOAN, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (!result.success) {
        if (result.errors && typeof result.errors === 'object') {
          const formattedErrors = Object.entries(result.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('\n');
          throw new Error(`Validation errors:\n${formattedErrors}`);
        }
        throw new Error(result.error || result.message || 'Failed to create loan request');
      }

      return { message: result.message };
    },
    onSuccess: (result) => {
      notification_alert('success', result.message || 'Loan request submitted successfully. Awaiting admin approval.');
      // Invalidate all ewf-my-loan queries (all sub-tabs) so the table refreshes
      queryClient.invalidateQueries({ queryKey: ['ewf-my-loan'] });
      closeLoanModal();
    },
    onError: (error) => {
      notification_alert('danger', error.message);
    },
  });

  const canAccessLoans = query.data?.canAccessLoans ?? false;
  const optInStatus = query.data?.optInStatus ?? 'OPT_IN_REQUIRED';
  const summary = query.data?.summary ?? null;
  const loans = query.data?.loans ?? [];
  const statusMessage = query.data?.statusMessage ?? '';
  const hasOutstandingLoan = (summary?.ongoing_loans_count ?? 0) > 0;
  const hasPendingLoan = (summary?.requested_loans_count ?? 0) > 0;

  useEffect(() => {
    if (!showLoanModal) return;
    const today = new Date();
    setFormData((prev) => ({
      ...prev,
      disbursal_date: toMonthFirst(new Date(today.getFullYear(), today.getMonth(), 1)),
      emi_start_date: toMonthFirst(new Date(today.getFullYear(), today.getMonth() + 1, 1)),
      rate_of_interest: '6',
      disbursal_mode: 'Payroll',
    }));
  }, [showLoanModal]);


  useEffect(() => {
    if (!canAccessLoans) {
      setShowLoanModal(false);
    }
  }, [canAccessLoans]);

  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateLoanForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.loan_amount || parseFloat(formData.loan_amount) <= 0) {
      newErrors.loan_amount = 'Valid loan amount is required';
    }
    if (!formData.total_emi_terms || parseInt(formData.total_emi_terms) <= 0) {
      newErrors.total_emi_terms = 'Valid EMI terms is required';
    }
    if (!formData.disbursal_date) newErrors.disbursal_date = 'Disbursal date is required';
    if (!formData.emi_start_date) newErrors.emi_start_date = 'EMI start date is required';
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitLoanRequest = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canAccessLoans) {
      notification_alert('danger', 'Loan access is available only after OPT-IN approval.');
      return;
    }
    if (!validateLoanForm()) return;
    submitMutation.mutate(formData);
  };

  const handleRequestOptIn = () => {
    // useEwfOptInRequest.onSuccess will call invalidateQueries(['ewf-my-loan'])
    // which auto-refetches all loan queries with updated opt-in status
    requestOptIn();
  };

  const tabTitle =
    ({
      outstanding: `${t('ewf.outstanding')} ${t('ewf.loans')}`,
      cleared:     `${t('ewf.cleared')} ${t('ewf.loans')}`,
      request:     `${t('ewf.request')} ${t('ewf.loans')}`,
      rejected:    `${t('ewf.rejected')} ${t('ewf.loans')}`,
    } as Record<string, string>)[activeSubTab] ?? 'Loans';

  const summaryCards = summary
    ? [
        {
          key: 'outstanding',
          title: `${t('ewf.outstanding')} ${t('ewf.principal')}`,
          value: formatCurrencyINR(summary.outstanding_principal),
          cardClass: 'attendanceCardBlue',
          iconWrapClass: 'attendanceIconBlue',
          footerClass: 'attendanceFooterBlue',
          iconTextClass: 'text-info',
          icon: 'pli-bank',
          valueClass: 'fs-3',
        },
        {
          key: 'ongoingEmi',
          title: `${t('ewf.ongoing')} ${t('ewf.emi')} (${t('ewf.monthly')})`,
          value: formatCurrencyINR(summary.total_ongoing_emi),
          cardClass: 'attendanceCardGreen',
          iconWrapClass: 'attendanceIconGreen',
          footerClass: 'attendanceFooterGreen',
          iconTextClass: 'text-success',
          icon: 'pli-receipt',
          valueClass: 'fs-3',
        },
        {
          key: 'ongoingLoans',
          title: `${t('ewf.ongoing')} ${t('ewf.loans')}`,
          value: String(summary.ongoing_loans_count),
          cardClass: 'attendanceCardAmber',
          iconWrapClass: 'attendanceIconAmber',
          footerClass: 'attendanceFooterAmber',
          iconTextClass: 'text-warning',
          icon: 'pli-coins',
          valueClass: 'fs-2',
        },
        {
          key: 'issued',
          title: `${t('ewf.total')} ${t('ewf.loans')} ${t('ewf.issued')}`,
          value: formatCurrencyINR(summary.total_loan_amount),
          cardClass: 'attendanceCardIndigo',
          iconWrapClass: 'attendanceIconIndigo',
          footerClass: 'attendanceFooterIndigo',
          icon: 'pli-money-bag',
          valueClass: 'fs-3',
        },
      ]
    : [];

  return {
    activeSubTab,
    setActiveSubTab,
    summaryLoading: query.isLoading,   // true only on very first load (no cached data yet)
    tableLoading: query.isFetching,    // true on any fetch including sub-tab changes
    error: query.error ? (query.error as Error).message : null,
    statusMessage,
    optInStatus,
    canAccessLoans,
    summary,
    loans,
    showLoanModal,
    setShowLoanModal,
    submitLoading: submitMutation.isPending,
    formData,
    formErrors,
    requestLoading,
    handleFormChange,
    submitLoanRequest,
    closeLoanModal,
    handleRequestOptIn: requestOptIn,
    tabTitle,
    summaryCards,
    hasOutstandingLoan,
    hasPendingLoan,
  };
}
