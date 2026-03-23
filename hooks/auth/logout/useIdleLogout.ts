import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useUserStore } from '@/stores/useUserStore';
import { getParsedUser } from '@/utils/getParsedUser';
import { lockSession, isSessionLocked } from '@/utils/auth';
import { notification_alert } from '@/utils/notifications';
import { handleLogout } from '@/hooks/auth/logout/useLogout';
import type { User } from '@/types/auth.types';

const IDLE_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MS) || 15 * 60 * 1000;

export function useIdleLogout() {
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const { clearUser } = useUserStore();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password'];
    const isPublicPage = publicPaths.some(path => pathname?.includes(path));

    if (isPublicPage) {
      return;
    }

    const resetTimers = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(async () => {
        if (isSessionLocked()) {
          return;
        }

        const parsedUser = getParsedUser<User>(user);

        if (parsedUser?.has_lock_pin) {
          // User has a lock PIN — lock the session and show the lock screen
          const fullPath = typeof window !== 'undefined'
            ? `${window.location.pathname}${window.location.search}${window.location.hash}`
            : (pathname || '/');

          lockSession(parsedUser.username, fullPath);
          notification_alert('warning', 'Session locked due to inactivity.', 'Session Locked');
        } else {
          // User has no lock PIN — perform full logout and redirect to login
          try {
            await handleLogout({
              setError: () => {},
              clearUser,
            });
          } catch (error) {
            console.error('Auto logout failed:', error);
          }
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
  }, [pathname, user, clearUser]);
}
