import { useState } from 'react';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { ewfAuthorizedRequest } from './request';

export function useEwfOptInRequest() {
  const [requestLoading, setRequestLoading] = useState(false);

  const requestOptIn = async (onSuccess?: (status?: string) => void) => {
    setRequestLoading(true);
    try {
      const { response, result } = await ewfAuthorizedRequest<{ optInStatus?: string }>(
        API_ENDPOINTS.EWF.MY_OPT_IN_REQUEST,
        {
        method: 'POST',
        body: JSON.stringify({}),
      }
      );

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Failed to submit opt-in request');
      }

      notification_alert('success', result.message || 'OPT-IN request submitted successfully');
      onSuccess?.(result.data?.optInStatus);
      return result;
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Failed to submit opt-in request';
      notification_alert('danger', message);
      throw submitError;
    } finally {
      setRequestLoading(false);
    }
  };

  return {
    requestLoading,
    requestOptIn,
  };
}
