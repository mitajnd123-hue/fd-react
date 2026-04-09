'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { decodeIncomingSwitchToken } from '@/legacy-bridge';
import { useUserStore } from '@/stores/useUserStore';
import type { User } from '@/types/auth.types';
import { applyAuthenticatedSession } from '@/hooks/auth/login/useLogin';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { getLockedUserId, getLockedUsername, isSessionLocked, setNewLockPinPromptPending, unlockSession } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';

// Token lifetime with grace period for network delays.
// Default is 5 minutes so pre-rendered Yii switch links do not expire before the user clicks.
// Override via NEXT_PUBLIC_SWITCH_TOKEN_TTL_SECONDS (e.g. "120" for 2 minutes).
function getTtlSeconds(): number {
  const env = process.env.NEXT_PUBLIC_SWITCH_TOKEN_TTL_SECONDS || '300';
  const parsed = env ? Number.parseInt(env, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 300;
}

function getTtlGraceSeconds(): number {
  return 30; // Grace period for clock skew and slow redirect chains
}

function normalizeIdentityValue(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }

  return null;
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
  const isLoginPath = normalizedPath === '/login';
  const isExcludedAuthPath =
    normalizedPath === '/forgot-password' ||
    normalizedPath === '/reset-password' ||
    normalizedPath === '/encrypt-decrypt-tool' ||
    normalizedPath === '/lock-screen' ||
    normalizedPath === '/system-check';
  const shouldSkipAutoLogin = isExcludedAuthPath || (isLoginPath && !token);

  const [isProcessing, setIsProcessing] = useState(Boolean(token && !shouldSkipAutoLogin));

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
      if (shouldSkipAutoLogin) {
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
        console.warn('[useAutoLogin] Token decode failed or missing fields', { 
          hasPayload: !!payload,
          hasUserId: !!payload?.user_id,
          hasUsername: !!payload?.username,
          hasTimestamp: !!payload?.timestamp
        });
        redirectToLogin();
        return;
      }

      const now = Math.floor(Date.now() / 1000);
      const ttl = getTtlSeconds();
      const grace = getTtlGraceSeconds();
      const tokenAge = now - payload.timestamp;
      
      // Allow token if it was issued recently (accounting for grace period)
      // and not issued in the future (with 5-second clock skew allowance)
      if (payload.timestamp > now + 5 || tokenAge > ttl + grace) {
        console.warn('[useAutoLogin] Token TTL validation failed', { 
          tokenAge, 
          ttl, 
          grace,
          timestamp: payload.timestamp,
          now
        });
        redirectToLogin();
        return;
      }

      if (!payload.access_token) {
        console.warn('[useAutoLogin] Token missing access_token');
        redirectToLogin();
        return;
      }

      // Keep lock only for same identity. Different identity should bypass lock after switch.
      if (isSessionLocked()) {
        const lockedUserId = normalizeIdentityValue(getLockedUserId());
        const incomingUserId = normalizeIdentityValue(payload.user_id);
        const lockedUsername = getLockedUsername()?.trim().toLowerCase() || null;
        const incomingUsername = payload.username.trim().toLowerCase() || null;

        const isDifferentById = Boolean(
          lockedUserId && incomingUserId && lockedUserId !== incomingUserId,
        );
        const isDifferentByUsername = Boolean(
          !isDifferentById && (!lockedUserId || !incomingUserId) &&
          lockedUsername && incomingUsername && lockedUsername !== incomingUsername,
        );

        if (isDifferentById || isDifferentByUsername) {
          unlockSession();
        }
      }

      const accessToken = payload.access_token;
      const refreshToken = payload.refresh_token || '';

      // Set session immediately after validation
      applyAuthenticatedSession({
        accessToken,
        refreshToken,
        user: normalizeUser(payload),
        setUser,
      });

      // Fetch full profile to get complete user data
      // Fire and forget - user can proceed with minimal profile if this fails
      try {
        const profileResponse = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.SWITCH_LOGIN, {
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
        } else {
          console.warn('[useAutoLogin] Profile fetch returned non-OK status', { 
            status: profileResponse.status,
            statusText: profileResponse.statusText
          });
        }
      } catch (err) {
        // Keep session active even if profile hydration fails.
        console.warn('[useAutoLogin] Profile fetch failed, continuing with minimal profile', { 
          error: err instanceof Error ? err.message : String(err)
        });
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
  }, [cleanedPath, router, setUser, shouldSkipAutoLogin, token]);

  return { isProcessingAutoLogin: isProcessing };
}
