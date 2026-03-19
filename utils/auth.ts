import { syncSwitchBridgeAuth } from '@/legacy-bridge';
/**
 * Authentication Utilities
 * Handles token storage and user session management
 */

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';
const LOCKED_SESSION_KEY = 'session_locked';
const LOCKED_USERNAME_KEY = 'locked_username';
const LOCKED_REDIRECT_PATH_KEY = 'locked_redirect_path';
const NEW_LOCK_PIN_PROMPT_KEY = 'new_lock_pin_prompt';
const SESSION_LOCK_CHANGED_EVENT = 'session-lock-changed';

/**
 * Check if code is running on client side
 */
function isClient(): boolean {
  return typeof window !== 'undefined';
}

function emitSessionLockChanged(): void {
  if (!isClient()) return;
  window.dispatchEvent(new Event(SESSION_LOCK_CHANGED_EVENT));
}

/**
 * Store authentication tokens
 */
export function setAuthTokens(accessToken: string, refreshToken: string): void {
  if (!isClient()) return;

  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

/**
 * Get access token
 */
export function getAccessToken(): string | null {
  if (!isClient()) return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Get refresh token
 */
export function getRefreshToken(): string | null {
  if (!isClient()) return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Store user data
 */
export function setUser(user: unknown): void {
  if (!isClient()) return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Get stored user data
 */
export function getUser<T = unknown>(): T | null {
  if (!isClient()) return null;

  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;

  try {
    return JSON.parse(userStr) as T;
  } catch {
    return null;
  }
}

/**
 * Clear all authentication data
 */
export function clearAuth(): void {
  if (!isClient()) return;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function getCookieValue(name: string): string | null {
  if (!isClient()) return null;

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) return null;

  return decodeURIComponent(cookie.slice(name.length + 1));
}

export function hasStoredAuthSession(): boolean {
  if (!isClient()) return false;

  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  const user = localStorage.getItem(USER_KEY);

  return Boolean(accessToken) && refreshToken !== null && user !== null;
}

export function hasAuthCookies(): boolean {
  if (!isClient()) return false;

  return getCookieValue('authToken') === 'true' && Boolean(getCookieValue('access_token'));
}

export function hasActiveClientSession(): boolean {
  return hasStoredAuthSession() && hasAuthCookies();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return hasActiveClientSession();
}
// ============= Session Locking Utilities =============
export function lockSession(username?: string, redirectPath?: string): void {
  if (!isClient()) return;

  sessionStorage.setItem(LOCKED_SESSION_KEY, 'true');
  if (username) {
    sessionStorage.setItem(LOCKED_USERNAME_KEY, username);
  }
  if (redirectPath) {
    sessionStorage.setItem(LOCKED_REDIRECT_PATH_KEY, redirectPath);
  }
  emitSessionLockChanged();
}
// clear session lock without clearing auth tokens (used for lock screen)
export function unlockSession(): void {
  if (!isClient()) return;

  sessionStorage.removeItem(LOCKED_SESSION_KEY);
  sessionStorage.removeItem(LOCKED_USERNAME_KEY);
  sessionStorage.removeItem(LOCKED_REDIRECT_PATH_KEY);
  emitSessionLockChanged();
}

// Check if session is currently locked
export function isSessionLocked(): boolean {
  if (!isClient()) return false;
  return sessionStorage.getItem(LOCKED_SESSION_KEY) === 'true';
}

// Get the username associated with the locked session (if any)
export function getLockedUsername(): string | null {
  if (!isClient()) return null;
  return sessionStorage.getItem(LOCKED_USERNAME_KEY);
}

// Get the redirect path to navigate to after unlocking (if any)
export function getLockedRedirectPath(): string {
  if (!isClient()) return '/';
  return sessionStorage.getItem(LOCKED_REDIRECT_PATH_KEY) || '/';
}

export function setNewLockPinPromptPending(isPending: boolean): void {
  if (!isClient()) return;

  if (isPending) {
    sessionStorage.setItem(NEW_LOCK_PIN_PROMPT_KEY, 'true');
    return;
  }

  sessionStorage.removeItem(NEW_LOCK_PIN_PROMPT_KEY);
}

export function hasPendingNewLockPinPrompt(): boolean {
  if (!isClient()) return false;
  return sessionStorage.getItem(NEW_LOCK_PIN_PROMPT_KEY) === 'true';
}

export function consumeNewLockPinPrompt(): boolean {
  if (!isClient()) return false;

  const isPending = hasPendingNewLockPinPrompt();
  if (isPending) {
    sessionStorage.removeItem(NEW_LOCK_PIN_PROMPT_KEY);
  }

  return isPending;
}

// overlay so reacts immediately to lock state changes without waiting for next render cycle of Providers
export const SESSION_LOCK_EVENT_NAME = SESSION_LOCK_CHANGED_EVENT;

export function syncAuthCookies(): void {
  if (!isClient()) return;
  // Switch bridge: keep Yii-compatible auth cookies synchronized with current token.
  syncSwitchBridgeAuth(getAccessToken());
}
