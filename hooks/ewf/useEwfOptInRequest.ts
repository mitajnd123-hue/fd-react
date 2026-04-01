import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';

type OptInResult = {
  optInStatus?: string;
  message?: string;
};

export function useEwfOptInRequest() {
  const queryClient = useQueryClient();

  const mutation = useMutation<OptInResult, Error, void>({
    mutationFn: async () => {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(API_ENDPOINTS.EWF.MY_OPT_IN_REQUEST, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const result = await response.json();
      const data = decryptIfEnabled(result.data) as OptInResult | null;

      if (!result.success) {
        throw new Error(result.error || result.message || 'Failed to submit opt-in request');
      }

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
        onSuccess?.(data?.optInStatus);
      },
    });
  };

  return {
    requestLoading: mutation.isPending,
    requestOptIn,
  };
}
