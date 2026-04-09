import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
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

const ATTENDANCE_CAN_VIEW_DROPDOWN_KEY = 'attendance_can_view_dropdown';

const persistAttendanceDropdownVisibility = (canViewDropdown?: boolean) => {
  if (typeof window === 'undefined') return;

  if (typeof canViewDropdown !== 'boolean') {
    localStorage.removeItem(ATTENDANCE_CAN_VIEW_DROPDOWN_KEY);
    return;
  }

  localStorage.setItem(
    ATTENDANCE_CAN_VIEW_DROPDOWN_KEY,
    canViewDropdown ? 'true' : 'false'
  );
};

/**
 * Custom hook to encapsulate all login form logic
 */
export function useLoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const { setUser } = useUserStore();
  const { setForceViewport } = useLoading();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => login(data),

    onSuccess: (response) => {
      if (!response.success) {
        const errorMessage =
          parseValidationErrors(response.errors) || response.message || 'Login failed';
        setError('root', { message: errorMessage });
        return;
      }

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
      persistAttendanceDropdownVisibility(response.data.canViewDropdown);
      setForceViewport(true);
      router.push('/');
    },

    onError: (error: Error) => {
      setError('root', { message: error.message || 'An unexpected error occurred' });
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    loginError: errors.root?.message ?? null,
    isLoading: loginMutation.isPending,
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
      persistAttendanceDropdownVisibility(response.data.canViewDropdown);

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