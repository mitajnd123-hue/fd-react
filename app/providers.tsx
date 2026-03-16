
'use client';

import { useEffect, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { useIdleLogout } from '@/hooks/useIdleLogout';
import { useUserStore } from '@/stores/useUserStore';

// Create a client
const queryClient = new QueryClient();


export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { initializeUser, clearUser } = useUserStore();
  
  useIdleLogout();
  
  // Initialize user from localStorage once on app start
  useEffect(() => {
    initializeUser();
  }, [initializeUser]);
  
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
    </QueryClientProvider>
  );
}
