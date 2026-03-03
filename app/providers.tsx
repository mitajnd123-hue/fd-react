
'use client';

import { useEffect, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { syncLegacyAuth } from '@/legacy-bridge';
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

    const getCookie = (name: string) => {
      const match = document.cookie
        .split('; ')
        .find(row => row.startsWith(`${name}=`));
      return match ? match.split('=')[1] : null;
    };

    const handleLogout = () => {
      clearLocalAuth();
      syncLegacyAuth(null);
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

    const interval = window.setInterval(() => {
      const authToken = getCookie('authToken');
      if (authToken !== 'true') {
        handleLogout();
      }
    }, 4000);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
    };
  }, [pathname, router]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
