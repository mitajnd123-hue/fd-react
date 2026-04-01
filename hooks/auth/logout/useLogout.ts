/**
 * Logout Hook and Handlers
 * Optimized for Next.js with proper separation of concerns
 */

import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { appQueryClient } from '@/app/providers/queryClient';
import { useUserStore } from '@/stores/useUserStore';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { clearAllBrowserStorage, clearAuth, getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';

function resetAppliedPreferences(): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.body.classList.remove('boxed-layout', 'centered-layout');
  document.body.classList.remove('in-quart', 'out-quart', 'in-back', 'out-back', 'in-out-back', 'steps', 'jumping', 'rubber');
  document.body.classList.add('front-container');

  const root = document.getElementById('root');
  if (root) {
    root.classList.remove('mn--min', 'mn--max', 'mn--push', 'mn--slide', 'mn--reveal');
    root.classList.remove('tm--expanded-hd', 'tm--fair-hd', 'tm--full-hd', 'tm--primary-mn', 'tm--primary-brand', 'tm--tall-hd');
    root.classList.remove('hd--sticky', 'mn--sticky');
  }

  document.documentElement.setAttribute('data-bs-theme', 'light');
  document.documentElement.removeAttribute('data-scheme');
  document.documentElement.setAttribute('dir', 'ltr');
  document.documentElement.style.fontSize = '';
}

/**
 * Custom hook to encapsulate all logout logic
 */
export function useLogout() {
  const router = useRouter();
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
        clearPreferencesState: () => {
          resetAppliedPreferences();
        },
        navigateToLogin: () => {
          router.replace('/login');
        },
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
  clearPreferencesState,
  navigateToLogin,
}: {
  setError: (msg: string) => void;
  clearUser: () => void;
  clearPreferencesState?: () => void;
  navigateToLogin?: () => void;
}) {
  const clearLocalAuth = () => {
    clearAuth();
    void clearAllBrowserStorage();
    clearUser(); // Clear Zustand store
    appQueryClient.clear();
    clearPreferencesState?.();
  };

  try {
    // Use the JWT access token so backend can revoke it.
    const token = getAccessToken() || '';

    // Call Yii2 logout endpoint to force logout from backend
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const redirectUrl = `${basePath}/login`;
    // Always clear local storage, session storage, and cookies regardless of API response
    clearUser();
    clearLocalAuth();
    // Switch bridge: clear Yii-compatible cookies when local logout starts.
    syncSwitchBridgeAuth(null);

    // Notify backend about frontend logout (for API routes)
    let logoutMessage = '';
    try {
      const response = await fetchWithAuthGuard(`${API_ENDPOINTS.AUTH.LOGOUT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          access_token: token,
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

    // Redirect to login page without hard reload when possible.
    if (navigateToLogin) {
      navigateToLogin();
    } else {
      window.location.replace(redirectUrl);
    }

  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
    setError(errorMessage);
    // Still clear local data even if error occurs
    try {
      clearLocalAuth();
      // Switch bridge: fallback cleanup to keep Yii and Next.js logout states aligned.
      syncSwitchBridgeAuth(null);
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

    // Redirect to login page without hard reload when possible.
    if (navigateToLogin) {
      navigateToLogin();
    } else {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      window.location.replace(`${basePath}/login`);
    }
  }
}
