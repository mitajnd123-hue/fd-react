import { useEffect, useRef } from 'react';
import { useRouter } from '@/i18n/navigation';
import { usePathname } from 'next/navigation';
import { handleLogout } from './useLogout';
import { useUserStore } from '@/stores/useUserStore';

const IDLE_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MS) || 15 * 60 * 1000;

export function useIdleLogout() {
  const router = useRouter();
  const pathname = usePathname();
  const { clearUser } = useUserStore();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  useEffect(() => {
    const publicPaths = ['/login', '/register', '/forgot-password'];
    const isPublicPage = publicPaths.some(path => pathname?.includes(path));

    if (isPublicPage) {
      return;
    }

    const resetTimers = () => {
      lastActivityRef.current = Date.now();

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(async () => {
        try {
          await handleLogout({
            setError: () => { },
            clearUser,
          });
          // No need to call router.push as handleLogout redirects via window.location.href
        } catch (error) {
          console.error('Auto logout failed:', error);
        }
      }, IDLE_TIMEOUT_MS);
    };

    const handleUserActivity = () => {
      resetTimers();
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

    events.forEach(event => {
      document.addEventListener(event, handleUserActivity);
    });

    resetTimers();

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity);
      });
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pathname, router, clearUser]);
}
