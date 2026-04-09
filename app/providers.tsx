
'use client';

import { useEffect, ReactNode, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClientProvider } from '@tanstack/react-query';
import { decodeIncomingSwitchToken, syncSwitchBridgeAuth } from '@/legacy-bridge';
import { useIdleLogout } from '@/hooks/auth/logout/useIdleLogout';
import { useUserStore } from '@/stores/useUserStore';
import { appQueryClient } from '@/app/providers/queryClient';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import {
  applyLockSessionSyncPayload,
  AUTH_STATE_CHANGED_EVENT_NAME,
  clearAuth,
  clearAllBrowserStorage,
  consumeNewLockPinPrompt,
  getAccessToken,
  getJwtRemainingTimeMs,
  getLockedUserId,
  getLockedUsername,
  getLockedRedirectPath,
  hydrateSessionLockState,
  hasActiveClientSession,
  LOCK_SESSION_SYNC_EVENT_KEY,
  isLogoutInProgress,
  isSessionLocked,
  lockSession,
  setLogoutInProgress,
  unlockSession,
  SESSION_LOCK_EVENT_NAME,
} from '@/utils/auth';
import LockScreen from '@/themes/nifty/components/view/lock-screen/LockScreen';
import ForgotLockPin from '@/themes/nifty/components/view/login/ForgotLockPin';

import { LoadingProvider } from '@/themes/nifty/context/LoadingContext';
import LoadingScreen from '@/themes/nifty/components/common/LoadingScreen';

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

export function Providers({ children }: { children: ReactNode }) {

  const router = useRouter();
  const pathname = usePathname();
  const { initializeUser, clearUser, user, isInitialized } = useUserStore();
  const [locked, setLocked] = useState(false);
  const [isLockStateReady, setIsLockStateReady] = useState(false);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const normalizedPath =
    basePath && pathname.startsWith(basePath)
      ? (pathname.slice(basePath.length) || '/')
      : pathname;
  const isForgotLockPinPath = normalizedPath === '/forgot-lock-pin' || normalizedPath.endsWith('/forgot-lock-pin');
  const isAuthPage =
    normalizedPath === '/login' ||
    normalizedPath === '/forgot-password' ||
    normalizedPath === '/reset-password' ||
    isForgotLockPinPath ||
    normalizedPath === '/encrypt-decrypt-tool' ||
    normalizedPath === '/lock-screen' ||
    normalizedPath === '/system-check';

  const getPositiveIntFromEnv = (value: string | undefined, fallback: number): number => {
    const parsed = Number.parseInt(value ?? '', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };

  const authCheckIntervalMs = getPositiveIntFromEnv(
    process.env.NEXT_PUBLIC_AUTH_CHECK_INTERVAL_MS,
    1000,
  );
  const logoutRequestTimeoutMs = getPositiveIntFromEnv(
    process.env.NEXT_PUBLIC_LOGOUT_REQUEST_TIMEOUT_MS,
    2000,
  );
  const jwtExpiryBufferSeconds = getPositiveIntFromEnv(
    process.env.NEXT_PUBLIC_JWT_EXPIRY_BUFFER_SECONDS,
    5,
  );
  
  useIdleLogout();

  // Keep prompt pending for users who still need to set a lock PIN.
  // Only clear after user state is initialized and lock PIN is already set.
  useEffect(() => {
    if (
      isInitialized &&
      hasActiveClientSession() &&
      !isAuthPage &&
      user?.has_lock_pin === true
    ) {
      consumeNewLockPinPrompt();
    }
  }, [isAuthPage, isInitialized, user?.has_lock_pin]);

  useEffect(() => {
    if (isAuthPage && isLogoutInProgress()) {
      setLogoutInProgress(false);
    }
  }, [isAuthPage]);

  // useEffect(() => {
  //   const handleLockShortcut = (event: KeyboardEvent) => {
  //     if (!event.ctrlKey || !event.shiftKey || event.code !== 'KeyL') {
  //       return;
  //     }

  //     event.preventDefault();

  //     if (isAuthPage || isSessionLocked()) {
  //       return;
  //     }

  //     const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  //     lockSession(undefined, fullPath);
  //   };

  //   window.addEventListener('keydown', handleLockShortcut);
  //   return () => {
  //     window.removeEventListener('keydown', handleLockShortcut);
  //   };
  // }, [isAuthPage]);
  useEffect(() => {
  const handleLockShortcut = (event: KeyboardEvent) => {
    // Only trigger on Ctrl+Shift+L
    if (!event.ctrlKey || !event.shiftKey || event.code !== 'KeyL') {
      return;
    }

    // Prevent the default browser behavior
    event.preventDefault();

    // Do nothing if on an auth page or session is already locked
    if (isAuthPage || isSessionLocked()) {
      return;
    }

    // **New check: only allow if user has a lock PIN**
    if (!user?.has_lock_pin) {
      return; // Do nothing if user cannot lock
    }

    const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    lockSession(user?.username, fullPath);
  };

  window.addEventListener('keydown', handleLockShortcut);
  return () => {
    window.removeEventListener('keydown', handleLockShortcut);
  };
}, [isAuthPage, user?.has_lock_pin]);
  
  // Initialize user from localStorage once on app start
  useEffect(() => {
    initializeUser();
  }, [initializeUser]);

  useEffect(() => {
    let isMounted = true;

    if (isAuthPage && !isSessionLocked()) {
      setLocked(false);
      setIsLockStateReady(true);
      return () => {
        isMounted = false;
      };
    }

    const reconcileLockStateForIncomingSwitch = () => {
      if (typeof window === 'undefined' || !isSessionLocked()) {
        return;
      }

      const incomingToken = new URLSearchParams(window.location.search).get('token');
      if (!incomingToken) {
        return;
      }

      const payload = decodeIncomingSwitchToken(incomingToken);
      if (!payload) {
        return;
      }

      const lockedUserId = normalizeIdentityValue(getLockedUserId()) ?? normalizeIdentityValue(user?.id);
      const incomingUserId = normalizeIdentityValue(payload.user_id);
      const lockedUsername = (getLockedUsername() || user?.username || '').trim().toLowerCase();
      const incomingUsername = (payload.username || '').trim().toLowerCase();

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
    };

    const hydrateAndSyncLockedState = async () => {
      await hydrateSessionLockState();
      reconcileLockStateForIncomingSwitch();
      if (!isMounted) return;
      setLocked(isSessionLocked());
      setIsLockStateReady(true);
    };

    const syncLockedState = () => {
      if (!isMounted) return;
      setLocked(isSessionLocked());
    };

    const syncLockedStateFromServer = async () => {
      await hydrateSessionLockState();
      reconcileLockStateForIncomingSwitch();
      if (!isMounted) return;
      setLocked(isSessionLocked());
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LOCK_SESSION_SYNC_EVENT_KEY) {
        if (!event.newValue) {
          void syncLockedStateFromServer();
          return;
        }

        try {
          const payload = JSON.parse(event.newValue) as Record<string, unknown>;
          const applied = applyLockSessionSyncPayload(payload);
          if (!applied) {
            void syncLockedStateFromServer();
            return;
          }

          reconcileLockStateForIncomingSwitch();
          if (!isMounted) return;
          setLocked(isSessionLocked());
        } catch {
          void syncLockedStateFromServer();
        }
      }
    };

    void hydrateAndSyncLockedState();
    window.addEventListener(SESSION_LOCK_EVENT_NAME, syncLockedState);
    window.addEventListener('storage', handleStorage);

    return () => {
      isMounted = false;
      window.removeEventListener(SESSION_LOCK_EVENT_NAME, syncLockedState);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isAuthPage, user?.id, user?.username]);

  useEffect(() => {
    if (!isLockStateReady || !locked) {
      return;
    }

    const basePathPrefix = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const storedPath = getLockedRedirectPath();
    const cleanStoredPath =
      basePathPrefix && storedPath.startsWith(basePathPrefix)
        ? (storedPath.slice(basePathPrefix.length) || '/')
        : storedPath;

    const isAllowedLockedPath =
      normalizedPath === cleanStoredPath || isForgotLockPinPath;
    const guardPath = isAllowedLockedPath
      ? (normalizedPath || '/')
      : (cleanStoredPath || '/');

    if (!isAllowedLockedPath) {
      router.replace(cleanStoredPath || '/');
    }

    const handlePopState = () => {
      window.history.pushState(null, '', `${basePathPrefix}${guardPath}`);
      router.replace(guardPath);
    };

    window.history.pushState(null, '', `${basePathPrefix}${guardPath}`);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isLockStateReady, locked, normalizedPath, router]);
  
  useEffect(() => {
    // Declare these first so handleLogout can reference them
    let isLoggingOut = false;
    let expiryTimeoutId: number | null = null;

    const hasIncomingSwitchToken = () => {
      if (typeof window === 'undefined') {
        return false;
      }

      return new URLSearchParams(window.location.search).has('token');
    };

    const clearLocalAuth = () => {
      clearAuth();
      void clearAllBrowserStorage();
      clearUser(); // Also clear Zustand store
      appQueryClient.clear();
    };

    const clearExpiryTimeout = () => {
      if (expiryTimeoutId !== null) {
        window.clearTimeout(expiryTimeoutId);
        expiryTimeoutId = null;
      }
    };

    const handleLogout = async () => {
      // Guard: if logout is already in progress, ignore all subsequent calls
      if (isLoggingOut) return;
      isLoggingOut = true;
      setLogoutInProgress(true);

      // Stop all timers immediately so nothing else fires during async logout
      clearExpiryTimeout();

      try {
        // Unlock session first if it's locked (ensures login page displays cleanly)
        if (isSessionLocked()) {
          unlockSession();
          setLocked(false);
        }

        // Get the access token before clearing auth
        const token = getAccessToken();

        // Call logout endpoint to revoke token on backend (with timeout)
        if (token) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), logoutRequestTimeoutMs);
          try {
            const response = await fetch(API_ENDPOINTS.AUTH.LOGOUT, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
              },
              credentials: 'include',
              signal: controller.signal,
              body: JSON.stringify({ access_token: token }),
            });
            await response.json().catch(() => ({} as Record<string, unknown>));
          } catch {
            // Logout request failed or timed out — proceed with local cleanup
          } finally {
            clearTimeout(timeoutId);
          }
        }
      } catch {
        // Unexpected error — still proceed with local cleanup
      } finally {
        // Always clear local auth regardless of API response
        clearLocalAuth();
        syncSwitchBridgeAuth(null);
        document.cookie = 'userRole=; path=/; max-age=0';
        if (!isAuthPage) {
          router.replace('/login');
        }
      }
    };

    const validateActiveSession = () => {
      // Skip if on auth page or logout already running
      if (isAuthPage || isLoggingOut) return;

      // Yii -> Next.js auto-login is client-side. While the one-time switch token
      // is still in the URL, avoid invalidating the session before auto-login applies it.
      if (hasIncomingSwitchToken()) return;

      if (!hasActiveClientSession()) {
        void handleLogout();
      }
    };

    const scheduleExpiryCheck = () => {
      clearExpiryTimeout();

      // Skip if on auth page or logout already running
      if (isAuthPage || isLoggingOut) return;

      // Note: intentionally NOT skipping when a switch token is present.
      // setAuthTokens has already stored the new tokens by the time AUTH_STATE_CHANGED fires,
      // so getAccessToken() is valid here. We need the expiry timer to be set up for the
      // switched-in session; without this the proactive expiry check is never scheduled.

      const remainingTime = getJwtRemainingTimeMs(getAccessToken(), jwtExpiryBufferSeconds);
      if (remainingTime === null) {
        validateActiveSession();
        return;
      }

      if (remainingTime <= 0) {
        void handleLogout();
        return;
      }

      expiryTimeoutId = window.setTimeout(() => {
        validateActiveSession();
        scheduleExpiryCheck();
      }, remainingTime);
    };

    const onStorage = (event: StorageEvent) => {
      // Only handle explicit logout signals from other tabs
      // Token changes (access_token, refresh_token, user) from other tabs should NOT trigger validation
      // because they might be legitimate auto-login or token rotation by another tab
      // The AUTH_STATE_CHANGED_EVENT handler (same-tab origin) handles session validation
      if (event.key === 'logout') {
        void handleLogout();
      }
    };

    const onFocus = () => {
      validateActiveSession();
      scheduleExpiryCheck();
    };

    const onAuthStateChanged = () => {
      validateActiveSession();
      scheduleExpiryCheck();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateActiveSession();
        scheduleExpiryCheck();
      }
    };

    // Check if there's an incoming switch token - if so, skip initial validation
    // because useAutoLogin hook will process it and set the session
    const hasSwitchToken = hasIncomingSwitchToken();

    // Only validate immediately if not auto-logging in
    if (!hasSwitchToken) {
      validateActiveSession();
      scheduleExpiryCheck();
    }

    const checkInterval = authCheckIntervalMs;
    const intervalId = window.setInterval(validateActiveSession, checkInterval);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    window.addEventListener(AUTH_STATE_CHANGED_EVENT_NAME, onAuthStateChanged);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearExpiryTimeout();
      window.clearInterval(intervalId);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener(AUTH_STATE_CHANGED_EVENT_NAME, onAuthStateChanged);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    authCheckIntervalMs,
    clearUser,
    isAuthPage,
    jwtExpiryBufferSeconds,
    logoutRequestTimeoutMs,
    router,
  ]);

  return (
    <LoadingProvider>
      <QueryClientProvider client={appQueryClient}>
        <LoadingScreen scope="viewport" />
        {(isAuthPage || isLockStateReady) && (
          <div
            style={{
              visibility: isLockStateReady && locked ? 'hidden' : 'visible',
            }}
            aria-hidden={isLockStateReady && locked}
          >
            {children}
          </div>
        )}
        {isLockStateReady && locked && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{ zIndex: 2000, backgroundColor: '#ffffff' }}
          >
            {isForgotLockPinPath ? (
              <ForgotLockPin />
            ) : (
              <LockScreen onUnlocked={() => setLocked(false)} />
            )}
          </div>
        )}
      </QueryClientProvider>
    </LoadingProvider>
  );
}

