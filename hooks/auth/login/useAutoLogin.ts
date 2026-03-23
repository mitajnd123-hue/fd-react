'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { decodeIncomingSwitchToken } from '@/legacy-bridge';
import { useUserStore } from '@/stores/useUserStore';
import type { User } from '@/types/auth.types';
import { applyAuthenticatedSession } from '@/hooks/auth/login/useLogin';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { setNewLockPinPromptPending } from '@/utils/auth';

// Prefix for per-tab replay protection so the same switch token is not processed twice.
const USED_TOKEN_PREFIX = 'switch_login_used:';

// Tight token lifetime reduces replay window for cross-platform switch links.
function getTtlSeconds(): number {
  return 60;
}

// Creates a minimal User object when switch token does not include full profile.
function normalizeUser(payload: {
  user_id: number;
  username: string;
  user?: unknown;
}): User {
  if (payload.user && typeof payload.user === 'object') {
    return payload.user as User;
  }

  return {
    id: payload.user_id,
    username: payload.username,
    email: undefined,
    emp_number: 0,
    employee: null,
    roles: [],
  } as User;
}

export function useAutoLogin() {
  // console.log(API_ENDPOINTS.AUTH.SWITCH_LOGIN);
  // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  // console.log(`Auto-login switch endpoint: ${basePath}/api/users/profile`);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setUser } = useUserStore();
  const token = searchParams.get('token');
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const normalizedPath =
    basePath && pathname.startsWith(basePath)
      ? (pathname.slice(basePath.length) || '/')
      : pathname;
  const isExcludedAuthPath =
    normalizedPath === '/login' ||
    normalizedPath === '/forgot-password' ||
    normalizedPath === '/reset-password' ||
    normalizedPath === '/encrypt-decrypt-tool' ||
    normalizedPath === '/lock-screen';

  const [isProcessing, setIsProcessing] = useState(Boolean(token && !isExcludedAuthPath));

  // Removes one-time switch token from URL after processing to avoid reuse/bookmark leaks.
  const cleanedPath = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('token');
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  useEffect(() => {
    let cancelled = false;

    const safeSetProcessing = (value: boolean) => {
      if (!cancelled) {
        setIsProcessing(value);
      }
    };

    const redirectToLogin = () => {
      safeSetProcessing(false);
      if (!cancelled) {
        router.replace('/login');
      }
    };

    const runAutoLogin = async () => {
      if (isExcludedAuthPath) {
        safeSetProcessing(false);
        return;
      }

      if (!token) {
        safeSetProcessing(false);
        return;
      }

      safeSetProcessing(true);

      // Switch bridge: validate/decode incoming Yii switch token via centralized helper.
      const payload = decodeIncomingSwitchToken(token);
      if (!payload || !payload.user_id || !payload.username || !payload.timestamp) {
        redirectToLogin();
        return;
      }

      const now = Math.floor(Date.now() / 1000);
      const ttl = getTtlSeconds();
      if (payload.timestamp > now + 5 || now - payload.timestamp > ttl) {
        redirectToLogin();
        return;
      }

      const replayKey = `${USED_TOKEN_PREFIX}${token}`;
      try {
        if (sessionStorage.getItem(replayKey)) {
          redirectToLogin();
          return;
        }
        sessionStorage.setItem(replayKey, String(Date.now()));
      } catch {
        // If sessionStorage is unavailable, continue with token validation flow.
      }

      if (!payload.access_token) {
        redirectToLogin();
        return;
      }

      const accessToken = payload.access_token;
      const refreshToken = payload.refresh_token || '';

      applyAuthenticatedSession({
        accessToken,
        refreshToken,
        user: normalizeUser(payload),
        setUser,
      });

      // Fetch full profile right after token session is set so UI behaves like regular login.
      try {
        const profileResponse = await fetch(API_ENDPOINTS.AUTH.SWITCH_LOGIN, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (profileResponse.ok) {
          const profileJson = await profileResponse.json();
          const profileData = decryptIfEnabled<User>(profileJson?.data);
          if (!cancelled && profileData) {
            setUser(profileData);

            const shouldPrompt =
              Object.prototype.hasOwnProperty.call(profileData, 'has_lock_pin') &&
              (profileData as { has_lock_pin?: boolean }).has_lock_pin === false;
            setNewLockPinPromptPending(shouldPrompt);
          }
        }
      } catch {
        // Keep session active even if profile hydration fails.
      }

      if (cancelled) {
        return;
      }

      router.replace(cleanedPath);
      safeSetProcessing(false);
    };

    runAutoLogin();

    return () => {
      cancelled = true;
    };
  }, [cleanedPath, isExcludedAuthPath, router, setUser, token]);

  return { isProcessingAutoLogin: isProcessing };
}
