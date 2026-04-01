import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, ForgotPasswordFormData } from '@/themes/nifty/utils/validation';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';

export function useForgotPassword() {
  const t = useTranslations();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      username: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setSubmitError(null);
    setIsLoading(true);

    const encryptedPayload = encryptIfEnabled({
      username: data.username,
      type: 'forgot-password',
    });

    const requestBody = isEncryptionEnabled()
      ? { payload: encryptedPayload, type: 'forgot-password' }
      : encryptedPayload;

    try {
      const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json().catch(() => null);

      if (result && (result.success === true || result.success === 'true' || result.status === 'success')) {
        notification_alert('success', result.message || 'Request submitted successfully.');
        reset();
        return;
      }

      const message =
        (result && (result.error || result.message)) ||
        'Unable to process forgot password request';
      setSubmitError(message);
      notification_alert('danger', message);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred';
      setSubmitError(message);
      notification_alert('danger', message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    t,
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    submitError,
    isLoading,
  };
}
