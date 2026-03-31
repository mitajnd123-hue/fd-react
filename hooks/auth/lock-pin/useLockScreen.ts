'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { useCurrentUser } from '@/stores/useUserStore';
import { getParsedUser } from '@/utils/getParsedUser';
import { User } from '@/types/auth.types';
import { verifyLockPin } from '@/services/authService';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { getAccessToken, getLockedRedirectPath, getLockedUsername, isSessionLocked, unlockSession } from '@/utils/auth';
import { notification_alert } from '@/utils/notifications';

const PIN_LENGTH = 6;

export function useLockScreen(onUnlocked?: () => void) {
  const t = useTranslations();
  const router = useRouter();
  const user = useCurrentUser();
  const parsedUser = getParsedUser<User>(user);

  const [pin, setPin] = useState('');
  const [showValidationError, setShowValidationError] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!onUnlocked && !isSessionLocked()) {
      router.replace('/');
    }
  }, [onUnlocked, router]);

  const displayName = parsedUser?.employee?.full_name || parsedUser?.username || 'Guest User';
  const displayRole = parsedUser?.role || parsedUser?.roles?.[0] || 'Administrator';
  const fallbackImage = `${ASSET_BASE}/img/profile-photos/1.png`;
  const profileImage = parsedUser?.employee?.profile_picture
    ? parsedUser.employee.profile_picture
    : fallbackImage;

  const [imgSrc, setImgSrc] = useState(profileImage);

  useEffect(() => {
    setImgSrc(profileImage);
  }, [profileImage]);

  const handlePinChange = (nextPin: string) => {
    setPin(nextPin);
    setShowValidationError(false);
    if (unlockError) {
      setUnlockError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUnlockError(null);

    if (pin.length !== PIN_LENGTH) {
      setShowValidationError(true);
      return;
    }

    setShowValidationError(false);

    const username = getLockedUsername() || parsedUser?.username;
    if (!username) {
      const message = 'Unable to identify locked account. Please login again.';
      setUnlockError(message);
      notification_alert('danger', message, 'Error');
      return;
    }

    const token = getAccessToken();
    if (!token) {
      const message = 'Authentication token missing. Please login again.';
      setUnlockError(message);
      notification_alert('danger', message, 'Error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyLockPin({ pin }, token);

      if (!response.success) {
        const message = parseValidationErrors(response.errors) || response.message || 'Unlock failed';
        setUnlockError(message);
        notification_alert('danger', message, 'Error');
        return;
      }

      unlockSession();

      if (onUnlocked) {
        onUnlocked();
        return;
      }

      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      const storedPath = getLockedRedirectPath();
      const cleanPath = basePath && storedPath.startsWith(basePath)
        ? (storedPath.slice(basePath.length) || '/')
        : storedPath;
      await router.replace(cleanPath || '/');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unlock failed';
      setUnlockError(message);
      notification_alert('danger', message, 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    t,
    pin,
    PIN_LENGTH,
    showValidationError,
    unlockError,
    isLoading,
    displayName,
    displayRole,
    imgSrc,
    setImgSrc,
    fallbackImage,
    handlePinChange,
    handleSubmit,
  };
}
