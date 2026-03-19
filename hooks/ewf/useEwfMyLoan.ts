import { useCallback, useEffect, useState } from 'react';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import type { Loan, LoanApiResponse, LoanSummary } from '@/themes/nifty/components/view/ewf/my/loan/columns';
import { formatCurrencyINR } from '@/themes/nifty/components/view/ewf/my/loan/columns';
import { useTranslations } from 'next-intl';
import { notification_alert } from '@/utils/notifications';
import { useEwfOptInRequest } from './useEwfOptInRequest';
import { ewfAuthorizedRequest } from './request';

type LoanRequestFormData = {
  loan_type: string;
  loan_amount: string;
  total_emi_terms: string;
  disbursal_mode: string;
  disbursal_date: string;
  emi_start_date: string;
  rate_of_interest: string;
};

export function useEwfMyLoan() {
  const t = useTranslations();
  const [activeSubTab, setActiveSubTab] = useState('outstanding');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<LoanSummary | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState<LoanRequestFormData>({
    loan_type: 'EWF Loan',
    loan_amount: '',
    total_emi_terms: '',
    disbursal_mode: 'Payroll',
    disbursal_date: '',
    emi_start_date: '',
    rate_of_interest: '6',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [optInStatus, setOptInStatus] = useState<'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED'>('OPT_IN_REQUIRED');
  const [canAccessLoans, setCanAccessLoans] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const { requestLoading, requestOptIn } = useEwfOptInRequest();

  const fetchLoans = useCallback(async () => {
    setTableLoading(true);
    setError(null);

    try {
      const { response, result } = await ewfAuthorizedRequest<LoanApiResponse['data']>(`${API_ENDPOINTS.EWF.MY_LOAN}?tab=${activeSubTab}`, {
        method: 'GET',
      });

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Failed to load loan data.');
      }

      const resolvedStatus = (result.data as any)?.optInStatus as 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED' | undefined;
      const resolvedAccess = Boolean((result.data as any)?.canAccessLoans ?? resolvedStatus === 'APPROVED');

      setOptInStatus(resolvedStatus ?? 'OPT_IN_REQUIRED');
      setCanAccessLoans(resolvedAccess);
      setStatusMessage(result.message || '');
      setSummary(result.data?.summary || null);
      setLoans(result.data?.loans || []);

      if (!resolvedAccess) {
        setShowLoanModal(false);
      }
    } catch (fetchError) {
      const message = fetchError instanceof Error ? fetchError.message : 'Failed to load loan data.';
      setError(message);
    } finally {
      setSummaryLoading(false);
      setTableLoading(false);
    }
  }, [activeSubTab]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  useEffect(() => {
    if (!showLoanModal) {
      return;
    }

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    setFormData((prev) => ({
      ...prev,
      disbursal_date: firstDayOfMonth.toISOString().split('T')[0],
      emi_start_date: lastDayOfMonth.toISOString().split('T')[0],
    }));
  }, [showLoanModal]);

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

  const closeLoanModal = () => {
    setFormData({
      loan_type: 'EWF Loan',
      loan_amount: '',
      total_emi_terms: '',
      disbursal_mode: 'Payroll',
      disbursal_date: '',
      emi_start_date: '',
      rate_of_interest: '6',
    });
    setFormErrors({});
    setShowLoanModal(false);
  };

  const submitLoanRequest = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!canAccessLoans) {
      notification_alert('danger', 'Loan access is available only after OPT-IN approval.');
      return;
    }

    if (!validateLoanForm()) return;

    setSubmitLoading(true);
    try {
      const { response, result } = await ewfAuthorizedRequest<LoanApiResponse['data']>(API_ENDPOINTS.EWF.MY_LOAN, {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (!response.ok || !result.success) {
        let errorMessage = result.error || result.message || `HTTP ${response.status}: Failed to create loan request`;

        if (result.errors && typeof result.errors === 'object') {
          const formattedErrors = Object.entries(result.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('\n');
          errorMessage = `Validation errors:\n${formattedErrors}`;
        }

        throw new Error(errorMessage);
      }

      notification_alert('success', result.message || 'Loan request created successfully!');
      await fetchLoans();
      closeLoanModal();
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Failed to create loan request';
      notification_alert('danger', message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleRequestOptIn = async () => {
    await requestOptIn((status) => {
      setOptInStatus((status as 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED' | undefined) ?? 'OPT_IN_PENDING');
      setCanAccessLoans(false);
      setStatusMessage('Your opt-in request is pending for approval.');
      setShowLoanModal(false);
      setSummary(null);
      setLoans([]);
    });
  };

  const tabTitle =
    activeSubTab === 'outstanding'
      ? `${t('ewf.outstanding')} ${t('ewf.loans')}`
      : activeSubTab === 'cleared'
        ? `${t('ewf.cleared')} ${t('ewf.loans')}`
        : activeSubTab === 'request'
          ? `${t('ewf.request')} ${t('ewf.loans')}`
          : 'Loans';

  const summaryCards = summary
    ? [
      {
        key: 'outstanding',
        title: `${t('ewf.outstanding')} ${t('ewf.principal')}`,
        value: 
        (summary.outstanding_principal),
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
    summaryLoading,
    tableLoading,
    error,
    statusMessage,
    optInStatus,
    canAccessLoans,
    summary,
    loans,
    showLoanModal,
    setShowLoanModal,
    submitLoading,
    formData,
    formErrors,
    requestLoading,
    handleFormChange,
    submitLoanRequest,
    closeLoanModal,
    handleRequestOptIn,
    tabTitle,
    summaryCards,
  };
}
