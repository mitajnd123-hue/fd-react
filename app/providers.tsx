
'use client';

import { useEffect, ReactNode, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { useIdleLogout } from '@/hooks/useIdleLogout';
import { useUserStore } from '@/stores/useUserStore';
import { hasActiveClientSession, isSessionLocked, lockSession, SESSION_LOCK_EVENT_NAME } from '@/utils/auth';
import LockScreen from '@/themes/nifty/components/view/lock-screen/LockScreen';

// Create a client
const queryClient = new QueryClient();


export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { initializeUser, clearUser } = useUserStore();
  const [locked, setLocked] = useState(false);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const normalizedPath =
    basePath && pathname.startsWith(basePath)
      ? (pathname.slice(basePath.length) || '/')
      : pathname;
  const isAuthPage =
    normalizedPath === '/login' ||
    normalizedPath === '/forgot-password' ||
    normalizedPath === '/reset-password' ||
    normalizedPath === '/forgot-lock-pin' ||
    normalizedPath === '/encrypt-decrypt-tool' ||
    normalizedPath === '/lock-screen';
  
  useIdleLogout();

  useEffect(() => {
    const handleLockShortcut = (event: KeyboardEvent) => {
      if (!event.ctrlKey || !event.shiftKey || event.code !== 'KeyL') {
        return;
      }

      event.preventDefault();

      if (isAuthPage || isSessionLocked()) {
        return;
      }

      const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      lockSession(undefined, fullPath);
    };

    window.addEventListener('keydown', handleLockShortcut);
    return () => {
      window.removeEventListener('keydown', handleLockShortcut);
    };
  }, [isAuthPage]);
  
  // Initialize user from localStorage once on app start
  useEffect(() => {
    initializeUser();
  }, [initializeUser]);

  useEffect(() => {
    const syncLockedState = () => {
      setLocked(isSessionLocked());
    };

    syncLockedState();
    window.addEventListener(SESSION_LOCK_EVENT_NAME, syncLockedState);
    window.addEventListener('focus', syncLockedState);

    return () => {
      window.removeEventListener(SESSION_LOCK_EVENT_NAME, syncLockedState);
      window.removeEventListener('focus', syncLockedState);
    };
  }, []);
  
  useEffect(() => {
    const clearLocalAuth = () => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      sessionStorage.clear();
      clearUser(); // Also clear Zustand store
    };

    const handleLogout = () => {
      clearLocalAuth();
      // Switch bridge: clear Yii-side auth cookies during cross-tab logout sync.
      syncSwitchBridgeAuth(null);
      document.cookie = 'authToken=; path=/; max-age=0';
      document.cookie = 'access_token=; path=/; max-age=0';
      document.cookie = 'refresh_token=; path=/; max-age=0';
      document.cookie = 'userRole=; path=/; max-age=0';
      if (!isAuthPage) {
        router.replace('/login');
        router.refresh();
      }
    };

    const validateActiveSession = () => {
      if (isAuthPage) return;

      if (!hasActiveClientSession()) {
        handleLogout();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === 'access_token' ||
        event.key === 'refresh_token' ||
        event.key === 'user'
      ) {
        validateActiveSession();
      }

      if (event.key === 'logout') {
        handleLogout();
      }
    };

    const onFocus = () => {
      validateActiveSession();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateActiveSession();
      }
    };

    validateActiveSession();

    const intervalId = window.setInterval(validateActiveSession, 1500);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [clearUser, isAuthPage, router]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {locked && !isAuthPage && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ zIndex: 2000, backgroundColor: 'rgba(255,255,255,0.92)' }}
        >
          <LockScreen onUnlocked={() => setLocked(false)} />
        </div>
      )}
    </QueryClientProvider>
  );
}
