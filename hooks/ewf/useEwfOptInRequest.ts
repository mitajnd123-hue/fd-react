import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { getEwfHeaders } from './ewfHookUtils';

type OptInResult = {
  optInStatus?: string;
  message?: string;
};

export function useEwfOptInRequest() {
  const queryClient = useQueryClient();

  const mutation = useMutation<OptInResult, Error, void>({
    mutationFn: async () => {
      const response = await fetchWithAuthGuard(API_ENDPOINTS.EWF.MY_OPT_IN_REQUEST, {
        method: 'POST',
        headers: getEwfHeaders(),
        body: JSON.stringify({}),
      }, { showNotification: false });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || result.message || 'Failed to submit opt-in request');
      }

      const data = decryptIfEnabled(result.data) as OptInResult | null;
      return { ...(data ?? {}), message: result.message };
    },
    onSuccess: (data) => {
      notification_alert('success', data.message || 'OPT-IN request submitted successfully');
      // Invalidate both dashboard and loan queries so they auto-refetch with updated opt-in status
      queryClient.invalidateQueries({ queryKey: ['ewf-my-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['ewf-my-loan'] });
    },
    onError: (error) => {
      notification_alert('danger', error.message);
    },
  });

  const requestOptIn = (onSuccess?: (status?: string) => void) => {
    mutation.mutate(undefined, {
      onSuccess: (data) => {
        if (typeof onSuccess === 'function') {
          onSuccess(data?.optInStatus);
        }
      },
    });
  };

  return {
    requestLoading: mutation.isPending,
    requestOptIn,
  };
}
