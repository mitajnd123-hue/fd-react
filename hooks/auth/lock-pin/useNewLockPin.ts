import { useState } from 'react';
import type { FormEvent } from 'react';
import { useUserStore } from '@/stores/useUserStore';
import { consumeNewLockPinPrompt, getAccessToken } from '@/utils/auth';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';
import { fetchWithAuthGuard } from '@/utils/httpClient';

interface UseNewLockPinOptions {
  onSuccess?: () => void;
}

export function useNewLockPin(options: UseNewLockPinOptions = {}) {
  const { onSuccess } = options;
  const updateUser = useUserStore((state) => state.updateUser);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [lockPinError, setLockPinError] = useState<string | null>(null);
  const [isSubmittingLockPin, setIsSubmittingLockPin] = useState(false);

  const handleSetLockPin = async () => {
    const trimmedNewPin = newPin.trim();
    const trimmedConfirmPin = confirmPin.trim();

    if (!trimmedNewPin || !trimmedConfirmPin) {
      setLockPinError('Both PIN fields are required.');
      return;
    }

    if (trimmedNewPin.length < 6) {
      setLockPinError('Lock PIN must be at least 6 characters.');
      return;
    }

    if (trimmedNewPin !== trimmedConfirmPin) {
      setLockPinError('Confirm PIN must match the new PIN.');
      return;
    }

    const token = getAccessToken() || '';
    // if (!token) {
    //   setLockPinError('Authentication required. Please login again.');
    //   return;
    // }

    setLockPinError(null);
    setIsSubmittingLockPin(true);

    try {
      const encryptedPayload = encryptIfEnabled({
        newPin: trimmedNewPin,
        confirmPin: trimmedConfirmPin,
      });

      const requestBody = isEncryptionEnabled()
        ? { payload: encryptedPayload }
        : encryptedPayload;

      const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.NEW_LOCK_PIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json().catch(() => null);
      const responseMessage =
        typeof result?.message === 'string' ? result.message.toLowerCase() : '';
      const isSuccess =
        !!result &&
        (
          result.status === 'success' ||
          (!result.error && !result.errors && responseMessage.includes(''))
        );

      if (!isSuccess) {
        const message =
          parseValidationErrors(result?.errors) ||
          result?.error ||
          result?.message ||
          'Lock PIN setup failed';
        setLockPinError(message);
        return;
      }

      notification_alert('success', result?.message || 'Lock PIN set successfully');
      consumeNewLockPinPrompt();
      updateUser({ has_lock_pin: true });
      setNewPin('');
      setConfirmPin('');
      onSuccess?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Lock PIN setup failed';
      setLockPinError(message);
    } finally {
      setIsSubmittingLockPin(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSetLockPin();
  };

  return {
    newPin,
    confirmPin,
    lockPinError,
    isSubmittingLockPin,
    setNewPin,
    setConfirmPin,
    handleSubmit,
    handleSetLockPin,
  };
}
