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
const LOGOUT_IN_PROGRESS_KEY = 'logout_in_progress';
const SESSION_LOCK_CHANGED_EVENT = 'session-lock-changed';
const AUTH_STATE_CHANGED_EVENT = 'auth-state-changed';

const SESSION_ACCESS_TOKEN_KEY = ACCESS_TOKEN_KEY;
const SESSION_REFRESH_TOKEN_KEY = REFRESH_TOKEN_KEY;
const LEGACY_TEMP_ACCESS_TOKEN_KEY = '__auth_access_token__';
const LEGACY_TEMP_REFRESH_TOKEN_KEY = '__auth_refresh_token__';

let runtimeAccessTokenSnapshot: string | null = null;
let runtimeRefreshTokenSnapshot: string | null = null;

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

function emitAuthStateChanged(): void {
  if (!isClient()) return;
  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
}

function normalizeJwtToken(token: string): string {
  const trimmed = token.trim();
  return trimmed.startsWith('Bearer ') ? trimmed.slice(7) : trimmed;
}

function invalidateClientAuthSession(): void {
  clearAuthTokens();
  emitAuthStateChanged();
}

/**
 * Store authentication tokens
 */
export function setAuthTokens(accessToken: string, refreshToken: string): void {
  if (!isClient()) return;

  const normalizedAccessToken = normalizeJwtToken(accessToken);
  const normalizedRefreshToken = normalizeJwtToken(refreshToken);

  const accessExp = getJwtExpiryTime(normalizedAccessToken);
  const refreshExp = getJwtExpiryTime(normalizedRefreshToken);
  if (accessExp === null || refreshExp === null) {
    invalidateClientAuthSession();
    return;
  }

  runtimeAccessTokenSnapshot = normalizedAccessToken;
  runtimeRefreshTokenSnapshot = normalizedRefreshToken;

  sessionStorage.setItem(SESSION_ACCESS_TOKEN_KEY, normalizedAccessToken);
  if (normalizedRefreshToken) {
    sessionStorage.setItem(SESSION_REFRESH_TOKEN_KEY, normalizedRefreshToken);
  } else {
    sessionStorage.removeItem(SESSION_REFRESH_TOKEN_KEY);
  }

  // Remove temporary keys from earlier migration so only one token entry exists.
  sessionStorage.removeItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);

  // Keep only non-sensitive auth marker cookie for route guards.
  document.cookie = 'authToken=true; path=/; SameSite=Lax';
  emitAuthStateChanged();
}

/**
 * Get access token
 */
export function getAccessToken(): string | null {
  if (!isClient()) return null;

  const token =
    sessionStorage.getItem(SESSION_ACCESS_TOKEN_KEY) ??
    sessionStorage.getItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
  if (!token) return null;

  if (runtimeAccessTokenSnapshot && token !== runtimeAccessTokenSnapshot) {
    invalidateClientAuthSession();
    return null;
  }

  if (!runtimeAccessTokenSnapshot) {
    runtimeAccessTokenSnapshot = token;
  }

  if (getJwtExpiryTime(token) === null) {
    invalidateClientAuthSession();
    return null;
  }

  return token;
}

/**
 * Get refresh token
 */
export function getRefreshToken(): string | null {
  if (!isClient()) return null;

  const token =
    sessionStorage.getItem(SESSION_REFRESH_TOKEN_KEY) ??
    sessionStorage.getItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);

  if (!token) return null;

  if (runtimeRefreshTokenSnapshot && token !== runtimeRefreshTokenSnapshot) {
    invalidateClientAuthSession();
    return null;
  }

  if (!runtimeRefreshTokenSnapshot) {
    runtimeRefreshTokenSnapshot = token;
  }

  if (getJwtExpiryTime(token) === null) {
    invalidateClientAuthSession();
    return null;
  }

  return token;
}

export function clearAuthTokens(): void {
  if (!isClient()) return;

  runtimeAccessTokenSnapshot = null;
  runtimeRefreshTokenSnapshot = null;

  sessionStorage.removeItem(SESSION_ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(SESSION_REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);

  // Remove old token cookies from previous sessions.
  document.cookie = `${ACCESS_TOKEN_KEY}=; path=/; max-age=0`;
  document.cookie = `${REFRESH_TOKEN_KEY}=; path=/; max-age=0`;
  document.cookie = 'authToken=; path=/; max-age=0';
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

  clearAuthTokens();
  localStorage.removeItem(USER_KEY);
  emitAuthStateChanged();
}

function getCookieValue(name: string): string | null {
  if (!isClient()) return null;

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) return null;

  return decodeURIComponent(cookie.slice(name.length + 1));
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = atob(paddedBase64);
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getPositiveIntFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function getJwtExpiryBufferSeconds(): number {
  return getPositiveIntFromEnv(process.env.NEXT_PUBLIC_JWT_EXPIRY_BUFFER_SECONDS, 5);
}

export function getJwtExpiryTime(token: string | null | undefined): number | null {
  if (!token) return null;

  const normalizedToken = normalizeJwtToken(token);

  const payload = decodeJwtPayload(normalizedToken);
  if (!payload || typeof payload.exp !== 'number') {
    return null;
  }

  return payload.exp;
}

export function getJwtRemainingTimeMs(token: string | null | undefined, bufferSeconds = 5): number | null {
  const expiryTime = getJwtExpiryTime(token);
  if (expiryTime === null) {
    return null;
  }

  return (expiryTime - bufferSeconds) * 1000 - Date.now();
}

export function isJwtExpired(token: string | null | undefined): boolean {
  const remainingTime = getJwtRemainingTimeMs(token, getJwtExpiryBufferSeconds());
  if (remainingTime === null) {
    return true;
  }

  return remainingTime <= 0;
}

export function hasStoredAuthSession(): boolean {
  if (!isClient()) return false;

  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();
  const user = localStorage.getItem(USER_KEY);

  return (
    Boolean(accessToken) &&
    Boolean(refreshToken) &&
    !isJwtExpired(accessToken) &&
    !isJwtExpired(refreshToken) &&
    user !== null
  );
}

export function hasAuthCookies(): boolean {
  if (!isClient()) return false;
  return getCookieValue('authToken') === 'true';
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

export function setLogoutInProgress(isInProgress: boolean): void {
  if (!isClient()) return;

  if (isInProgress) {
    sessionStorage.setItem(LOGOUT_IN_PROGRESS_KEY, 'true');
    return;
  }

  sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
}

export function isLogoutInProgress(): boolean {
  if (!isClient()) return false;
  return sessionStorage.getItem(LOGOUT_IN_PROGRESS_KEY) === 'true';
}

// overlay so reacts immediately to lock state changes without waiting for next render cycle of Providers
export const SESSION_LOCK_EVENT_NAME = SESSION_LOCK_CHANGED_EVENT;
export const AUTH_STATE_CHANGED_EVENT_NAME = AUTH_STATE_CHANGED_EVENT;

export function syncAuthCookies(): void {
  if (!isClient()) return;
  // Switch bridge: keep Yii-compatible auth cookies synchronized with current token.
  syncSwitchBridgeAuth(getAccessToken());
}
