import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { resetPasswordSchema, ResetPasswordFormData } from '@/themes/nifty/utils/validation';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { fetchWithAuthGuard } from '@/utils/httpClient';

export function useResetPassword() {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);

  const [isTokenVerified, setIsTokenVerified] = useState(false);
  const [isVerifyingToken, setIsVerifyingToken] = useState(true);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setTokenError('Missing reset token');
        setIsTokenVerified(false);
        setIsVerifyingToken(false);
        return;
      }

      setIsVerifyingToken(true);
      setTokenError(null);

      const encryptedPayload = encryptIfEnabled({ token, type: 'forgot-password' });
      const requestBody = isEncryptionEnabled()
        ? { payload: encryptedPayload, type: 'forgot-password' }
        : encryptedPayload;

      try {
        const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.VERIFY_RESET_TOKEN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        const result = await response.json().catch(() => null);
        if (result && (result.success === true || result.success === 'true' || result.status === 'success')) {
          setIsTokenVerified(true);
        } else {
          setIsTokenVerified(false);
          setTokenError((result && (result.error || result.message)) || 'Reset link is invalid or expired');
        }
      } catch (error: unknown) {
        setIsTokenVerified(false);
        setTokenError(error instanceof Error ? error.message : 'Failed to verify reset token');
      } finally {
        setIsVerifyingToken(false);
      }
    };

    verifyToken();
  }, [token]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    setSubmitError(null);
    setIsSubmitting(true);

    const encryptedPayload = encryptIfEnabled({
      token,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
      type: 'forgot-password',
    });

    const requestBody = isEncryptionEnabled() ? { payload: encryptedPayload } : encryptedPayload;

    try {
      const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json().catch(() => null);
      if (result && (result.success === true || result.success === 'true' || result.status === 'success')) {
        notification_alert('success', result.message || 'Password has been reset successfully');
        reset();
        router.push('/login');
        return;
      }

      const message = (result && (result.error || result.message)) || 'Failed to reset password';
      setSubmitError(message);
      notification_alert('danger', message);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An unexpected error occurred';
      setSubmitError(message);
      notification_alert('danger', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    t,
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    isTokenVerified,
    isVerifyingToken,
    tokenError,
    submitError,
    isSubmitting,
  };
}
