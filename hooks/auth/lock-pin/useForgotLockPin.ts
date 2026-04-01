import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { getAccessToken, getLockedRedirectPath, lockSession } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';

export function useForgotLockPin() {
  const t = useTranslations();
  const router = useRouter();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    const trimmedNewPin = newPin.trim();
    const trimmedConfirmPin = confirmPin.trim();

    if (!trimmedNewPin || !trimmedConfirmPin) {
      setSubmitError('Both PIN fields are required.');
      return;
    }

    if (trimmedNewPin.length < 6) {
      setSubmitError('Lock PIN must be at least 6 characters.');
      return;
    }

    if (trimmedNewPin !== trimmedConfirmPin) {
      setSubmitError('Confirm PIN must match the new PIN.');
      return;
    }

    const token = getAccessToken() || '';
    // if (!token) {
    //   setSubmitError('Authentication required. Please login again.');
    //   return;
    // }

    setSubmitError(null);
    setIsLoading(true);

    const encryptedPayload = encryptIfEnabled({
      newPin: trimmedNewPin,
      confirmPin: trimmedConfirmPin,
    });

    const requestBody = isEncryptionEnabled()
      ? { payload: encryptedPayload, type: 'forgot-lock-pin' }
      : encryptedPayload;

    try {
      const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.FORGOT_LOCK_PIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json().catch(() => null);

      if (result && (result.success === true || result.success === 'true' || result.status === 'success')) {
        notification_alert('success', result.message || 'Request submitted successfully.');
        setNewPin('');
        setConfirmPin('');
        lockSession();
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
        const storedPath = getLockedRedirectPath();
        const cleanPath = basePath && storedPath.startsWith(basePath)
          ? (storedPath.slice(basePath.length) || '/')
          : storedPath;
        void router.replace(cleanPath || '/');
        return;
      }

      const message =
        parseValidationErrors(result?.errors) ||
        (result && (result.error || result.message)) ||
        'Unable to process forgot lock PIN request';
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
    newPin,
    confirmPin,
    submitError,
    isLoading,
    setNewPin,
    setConfirmPin,
    handleSubmit,
  };
}
