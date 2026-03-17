
'use client';

import { useEffect, ReactNode, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { useIdleLogout } from '@/hooks/useIdleLogout';
import { useUserStore } from '@/stores/useUserStore';
import { isSessionLocked, SESSION_LOCK_EVENT_NAME } from '@/utils/auth';
import LockScreen from '@/themes/nifty/components/view/lock-screen/LockScreen';

// Create a client
const queryClient = new QueryClient();


export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { initializeUser, clearUser } = useUserStore();
  const [locked, setLocked] = useState(false);
  
  useIdleLogout();
  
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
      if (pathname !== '/login') {
        router.replace('/login');
        router.refresh();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === 'logout') {
        handleLogout();
      }
    };

    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [clearUser, pathname, router]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {locked && pathname !== '/login' && (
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
