/**
 * Logout Hook and Handlers
 * Optimized for Next.js with proper separation of concerns
 */

import { useState } from 'react';
import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { useUserStore } from '@/stores/useUserStore';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';

/**
 * Custom hook to encapsulate all logout logic
 */
export function useLogout() {
  const { clearUser } = useUserStore();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [logoutSuccess, setLogoutSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogoutClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    setLogoutError(null);
    setLogoutSuccess(null);
    setIsLoading(true);

    try {
      await handleLogout({
        setError: setLogoutError,
        clearUser,
      });
      // Redirect is handled inside handleLogout after showing success message
    } finally {
      setIsLoading(false);
    }
  };

  return {
    handleLogout: handleLogoutClick,
    logoutError,
    logoutSuccess,
    isLoading,
  };
}

/**
 * Handles the full logout process for the view, including error state
 */
export async function handleLogout({
  setError,
  clearUser,
}: {
  setError: (msg: string) => void;
  clearUser: () => void;
}) {
  const clearLocalAuth = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    clearUser(); // Clear Zustand store
  };

  try {
    // Get token from cookie
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('authToken='))
      ?.split('=')[1];

    // Call Yii2 logout endpoint to force logout from backend
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const redirectUrl = `${basePath}/login`;
    // Always clear local storage, session storage, and cookies regardless of API response
    localStorage.clear();
    sessionStorage.clear();
    clearUser();
    // Switch bridge: clear Yii-compatible cookies when local logout starts.
    syncSwitchBridgeAuth(null);

    // Notify backend about frontend logout (for API routes)
    let logoutMessage = '';
    try {
      const response = await fetch(`${API_ENDPOINTS.AUTH.LOGOUT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          access_token: token || '',
        }),
      });
      const data = await response.json().catch(() => ({}));
      logoutMessage = data?.message || '';
    } catch {
      // API logout failed, but continue
    }

    // Notify other tabs about logout using BroadcastChannel
    try {
      const logoutChannel = new BroadcastChannel('auth_channel');
      logoutChannel.postMessage({ type: 'LOGOUT', timestamp: Date.now() });
      logoutChannel.close();

      // Fallback: Also set localStorage for older browsers
      localStorage.setItem('logout', Date.now().toString());
    } catch {
      // ignore
    }

    // Show success notification before redirecting
    notification_alert('success', logoutMessage || 'Logged out successfully');

    // Prevent back button after logout - clear history and use replace
    try {
      // Clear browser history to prevent back navigation
      window.history.pushState(null, '', redirectUrl);
      window.history.replaceState(null, '', redirectUrl);

      // Prevent back button navigation
      window.addEventListener('popstate', function () {
        window.history.pushState(null, '', redirectUrl);
      });
    } catch {
      // Ignore history manipulation errors
    }

    // Redirect to login page immediately (replace prevents back button)
    window.location.replace(redirectUrl);

  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
    setError(errorMessage);
    // Still clear local data even if error occurs
    try {
      clearLocalAuth();
      // Switch bridge: fallback cleanup to keep Yii and Next.js logout states aligned.
      syncSwitchBridgeAuth(null);
      document.cookie = 'authToken=; path=/; max-age=0';
      document.cookie = 'access_token=; path=/; max-age=0';
      document.cookie = 'refresh_token=; path=/; max-age=0';
      document.cookie = 'userRole=; path=/; max-age=0';
      document.cookie = 'logout_signal=; path=/; max-age=0';
      try {
        localStorage.setItem('logout', Date.now().toString());
      } catch {
        // ignore
      }
    } catch {
      // Failed to clear local data
    }

    // Redirect to login page immediately (replace prevents back button)
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    window.location.replace(`${basePath}/login`);
  }
}
