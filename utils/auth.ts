import { syncSwitchBridgeAuth } from '@/legacy-bridge';
/**
 * Authentication Utilities
 * Handles token storage and user session management
 */

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

/**
 * Check if code is running on client side
 */
function isClient(): boolean {
  return typeof window !== 'undefined';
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

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export function syncAuthCookies(): void {
  if (!isClient()) return;
  // Switch bridge: keep Yii-compatible auth cookies synchronized with current token.
  syncSwitchBridgeAuth(getAccessToken());
}
