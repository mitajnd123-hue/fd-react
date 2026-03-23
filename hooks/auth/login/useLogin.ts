import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '@/themes/nifty/utils/validation';
import { login } from '@/services/authService';
import { setAuthTokens, syncAuthCookies } from '@/utils/auth';
import { setNewLockPinPromptPending } from '@/utils/auth';
import { useRouter } from '@/i18n/navigation';
import { useUserStore } from '@/stores/useUserStore';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';
import type { User } from '@/types/auth.types';


/**
 * Custom hook to encapsulate all login form logic
 */
export function useLoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const { setUser } = useUserStore();
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoginError(null);
    setIsLoading(true);
    
    const isSuccess = await handleLogin({
      ...data,
      setError: setLoginError,
      setUser,
      router,
    });

    if (!isSuccess) {
      setIsLoading(false);
    }
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    loginError,
    isLoading,
    t,
  };
}

/**
 * Handles the full login process
 */
export async function handleLogin({
  username,
  password,
  setError,
  setUser,
  router,
}: {
  username: string;
  password: string;
  setError: (msg: string) => void;
  setUser: (user: User | null) => void;
  router: { push: (href: string) => void | Promise<void> };
}): Promise<boolean> {
  try {
    const response = await login({ username, password });

    if (response.success) {
      const decryptedUser = response.data.user
        ? decryptIfEnabled<User>(response.data.user as User)
        : null;

      const shouldShowLockPinPrompt =
        !!decryptedUser &&
        Object.prototype.hasOwnProperty.call(decryptedUser, 'has_lock_pin') &&
        (decryptedUser as { has_lock_pin?: boolean }).has_lock_pin === false;

      setNewLockPinPromptPending(shouldShowLockPinPrompt);

      applyAuthenticatedSession({
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
        user: response.data.user,
        setUser,
      });

      const successMessage = (response.data as { message?: string } | undefined)?.message || response.message || '';
      notification_alert('success', successMessage);

      // Redirect to home/dashboard
      await router.push('/');
      return true;
    } else {
      const errorMessage =
        parseValidationErrors(response.errors) || response.message || 'Login failed';
      setError(errorMessage);
      return false;
    }
  } catch (err: unknown) {
    setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    return false;
  }
}

export function applyAuthenticatedSession({
  accessToken,
  refreshToken,
  user,
  setUser,
}: {
  accessToken: string;
  refreshToken: string;
  user: unknown;
  setUser: (user: User | null) => void;
}): void {
  setAuthTokens(accessToken, refreshToken);

  const decryptedUser = user ? decryptIfEnabled<User>(user as User) : null;
  setUser(decryptedUser);

  // Force host cookies so proxy checks work even if COOKIE_DOMAIN is misconfigured.
  document.cookie = `access_token=${encodeURIComponent(accessToken)}; path=/; SameSite=Lax`;
  document.cookie = `authToken=true; path=/; SameSite=Lax`;
  if (refreshToken) {
    document.cookie = `refresh_token=${encodeURIComponent(refreshToken)}; path=/; SameSite=Lax`;
  }

  syncAuthCookies();
}