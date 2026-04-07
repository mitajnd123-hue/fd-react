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
import { useLoading } from '@/themes/nifty/context/LoadingContext';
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

  const { setForceViewport } = useLoading();

  const onSubmit = async (data: LoginFormData) => {
    setLoginError(null);
    setIsLoading(true);

    const isSuccess = await handleLogin({
      ...data,
      setError: setLoginError,
      setUser,
      router,
    });

    if (isSuccess) {
      setForceViewport(true);
    } else {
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

      if (typeof window !== 'undefined') {
        const payload = response.data as {
          canViewDropdown?: boolean;
        };
        const loginFlag =
          typeof payload.canViewDropdown === 'boolean'
            ? payload.canViewDropdown
            : null;

        if (loginFlag === null) {
          localStorage.removeItem('attendance_can_view_dropdown');
        } else {
          localStorage.setItem('attendance_can_view_dropdown', loginFlag ? 'true' : 'false');
        }
      }

      // const successMessage = (response.data as { message?: string } | undefined)?.message || response.message || '';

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

  syncAuthCookies();
}