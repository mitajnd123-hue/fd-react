import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { LoanDetail } from '@/themes/nifty/components/view/me/ewf/loan/columns';
import { getEwfHeaders, buildEwfBody } from './ewfHookUtils';

export function useEwfLoanDetail(loanId: number | null) {
    const t = useTranslations();
    const query = useQuery<LoanDetail>({
        queryKey: ['ewf-loan-detail', loanId],
        enabled: loanId !== null && loanId > 0,
        staleTime: 30_000,
        retry: 1,
        queryFn: async () => {
            const response = await fetchWithAuthGuard(API_ENDPOINTS.EWF.MY_LOAN_DETAIL, {
                method: 'POST',
                headers: getEwfHeaders(),
                body: JSON.stringify(buildEwfBody({ lid: loanId })),
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || result.message || 'Failed to load loan detail');
            }

            return decryptIfEnabled(result.data) as LoanDetail;
        },
    });

    const loan = query.data;

    const isRequested        = loan?.status === 'REQUESTED';
    const isPendingDisbursal = loan?.status === 'APPROVED' && loan?.loan_status === 'PENDING';
    const isInProgress       = loan?.loan_status === 'IN_PROGRESS';

    const paidVsLeftOption = useMemo(() => ({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { bottom: '0%', left: 'center', textStyle: { fontSize: 12 } },
        series: [{
            name: t('ewf.myLoan.amount'),
            type: 'pie',
            radius: ['48%', '68%'],
            avoidLabelOverlap: false,
            label: { show: false },
            itemStyle: { borderRadius: 4 },
            data: [
                { value: loan?.total_paid      ?? 0, name: t('ewf.myLoan.paid'), itemStyle: { color: '#198754' } },
                { value: loan?.remaining_amount ?? 0, name: t('ewf.myLoan.left'), itemStyle: { color: '#dee2e6' } },
            ],
        }],
    }), [loan?.total_paid, loan?.remaining_amount, t]);

    const principalVsInterestOption = useMemo(() => ({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { bottom: '0%', left: 'center', textStyle: { fontSize: 12 } },
        series: [{
            name: t('ewf.myLoan.principalVsInterest'),
            type: 'pie',
            radius: ['48%', '68%'],
            avoidLabelOverlap: false,
            label: { show: false },
            itemStyle: { borderRadius: 4 },
            data: [
                { value: loan?.loan_amount    ?? 0, name: t('ewf.principal'), itemStyle: { color: '#3b82f6' } },
                { value: loan?.total_interest ?? 0, name: t('ewf.myLoan.interest'),  itemStyle: { color: '#ef4444' } },
            ],
        }],
    }), [loan?.loan_amount, loan?.total_interest, t]);

    return {
        ...query,
        isRequested,
        isPendingDisbursal,
        isInProgress,
        paidVsLeftOption,
        principalVsInterestOption,
    };
}