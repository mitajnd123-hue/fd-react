import { syncSwitchBridgeAuth } from '@/legacy-bridge';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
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
const LOCK_SESSION_SYNC_KEY = 'lock_session_sync';
const TOKEN_INTEGRITY_MARKER_KEY = 'auth_token_integrity_marker';
const SESSION_LOCK_CHANGED_EVENT = 'session-lock-changed';
const AUTH_STATE_CHANGED_EVENT = 'auth-state-changed';

const SESSION_ACCESS_TOKEN_KEY = ACCESS_TOKEN_KEY;
const SESSION_REFRESH_TOKEN_KEY = REFRESH_TOKEN_KEY;
const LEGACY_TEMP_ACCESS_TOKEN_KEY = '__auth_access_token__';
const LEGACY_TEMP_REFRESH_TOKEN_KEY = '__auth_refresh_token__';

let runtimeAccessTokenSnapshot: string | null = null;
let runtimeRefreshTokenSnapshot: string | null = null;
let runtimeSessionLocked = false;
let runtimeLockedUserId: string | null = null;
let runtimeLockedUsername: string | null = null;
let runtimeLockedRedirectPath = '/';

type LockSessionSyncPayload = {
  locked: boolean;
  userId?: string;
  username?: string;
  redirectPath?: string;
};

type LockSessionSyncEnvelope = {
  encrypted: boolean;
  payload: string | LockSessionSyncPayload;
  ts: number;
};

let hasHydratedLockStateFromServer = false;

function normalizeIdentityValue(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }

  return null;
}

function getLockSessionApiUrl(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  return `${basePath}/api/auth/lock-session`;
}

function persistLockSessionState(payload: LockSessionSyncPayload): void {
  if (!isClient()) return;

  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;
  const requestBody =
    encryptionEnabled && typeof encryptedPayload === 'string'
      ? { payload: encryptedPayload }
      : payload;

  void fetch(getLockSessionApiUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'include',
    body: JSON.stringify(requestBody),
  }).catch(() => {
    // Ignore persistence failures; runtime lock state remains source of truth in-tab.
  });
}

/**
 * Check if code is running on client side
 */
function isClient(): boolean {
  return typeof window !== 'undefined';
}

async function runBestEffort(task: () => void | Promise<void>): Promise<void> {
  try {
    await task();
  } catch {
    // ignore intentionally: storage cleanup is best-effort
  }
}

export async function clearAllBrowserStorage(): Promise<void> {
  if (!isClient()) return;

  await runBestEffort(async () => {
    localStorage.clear();
  });

  await runBestEffort(async () => {
    sessionStorage.clear();
  });

  // Clear JS-accessible cookies for current host/path.
  await runBestEffort(async () => {
    const cookies = document.cookie ? document.cookie.split(';') : [];
    for (const cookie of cookies) {
      const key = cookie.split('=')[0]?.trim();
      if (!key) continue;
      document.cookie = `${key}=; path=/; max-age=0`;
      document.cookie = `${key}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
  });

  // Clear Cache Storage (used by service workers / fetch caching).
  await runBestEffort(async () => {
    if ('caches' in window) {
      const cacheKeys = await caches.keys();
      await Promise.allSettled(cacheKeys.map((key) => caches.delete(key)));
    }
  });

  // Clear IndexedDB databases.
  await runBestEffort(async () => {
    if (typeof indexedDB !== 'undefined') {
      const deleteDb = (name: string) => new Promise<void>((resolve) => {
        try {
          const request = indexedDB.deleteDatabase(name);
          request.onsuccess = () => resolve();
          request.onerror = () => resolve();
          request.onblocked = () => resolve();
        } catch {
          resolve();
        }
      });

      if (typeof indexedDB.databases === 'function') {
        const dbs = await indexedDB.databases();
        const names = dbs
          .map((db) => db.name)
          .filter((name): name is string => Boolean(name));
        await Promise.allSettled(names.map((name) => deleteDb(name)));
      }
    }
  });

  // Unregister service workers so they do not repopulate client caches.
  await runBestEffort(async () => {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.allSettled(registrations.map((registration) => registration.unregister()));
    }
  });
}

function emitSessionLockChanged(): void {
  if (!isClient()) return;
  window.dispatchEvent(new Event(SESSION_LOCK_CHANGED_EVENT));
}

function emitAuthStateChanged(): void {
  if (!isClient()) return;
  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
}

function emitLockSessionSyncSignal(payload: LockSessionSyncPayload): void {
  if (!isClient()) return;

  try {
    const encryptionEnabled = isEncryptionEnabled();
    const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;

    const syncValue: LockSessionSyncEnvelope | (LockSessionSyncPayload & { ts: number }) =
      encryptionEnabled && typeof encryptedPayload === 'string'
        ? {
          encrypted: true,
          payload: encryptedPayload,
          ts: Date.now(),
        }
        : {
          ...payload,
          ts: Date.now(),
        };

    localStorage.setItem(
      LOCK_SESSION_SYNC_KEY,
      JSON.stringify(syncValue),
    );
  } catch {
    // ignore
  }
}

function applyLockStatePayload(payload: Partial<LockSessionSyncPayload>): void {
  runtimeSessionLocked = payload.locked === true;
  runtimeLockedUserId = normalizeIdentityValue(payload.userId);
  runtimeLockedUsername =
    typeof payload.username === 'string' && payload.username.trim().length > 0
      ? payload.username
      : null;
  runtimeLockedRedirectPath =
    typeof payload.redirectPath === 'string' && payload.redirectPath.trim().length > 0
      ? payload.redirectPath
      : '/';
}

function normalizeJwtToken(token: string): string {
  const trimmed = token.trim();
  return trimmed.startsWith('Bearer ') ? trimmed.slice(7) : trimmed;
}

function getStoredAccessTokenRaw(): string | null {
  if (!isClient()) return null;
  return localStorage.getItem(SESSION_ACCESS_TOKEN_KEY) ?? localStorage.getItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
}

function getStoredRefreshTokenRaw(): string | null {
  if (!isClient()) return null;
  return localStorage.getItem(SESSION_REFRESH_TOKEN_KEY) ?? localStorage.getItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);
}

function computeTokenIntegrityMarker(accessToken: string, refreshToken: string | null): string {
  const combined = `${accessToken}::${refreshToken ?? ''}`;
  let hash = 2166136261;

  for (let index = 0; index < combined.length; index += 1) {
    hash ^= combined.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, '0');
}

function setStoredTokenIntegrityMarker(accessToken: string, refreshToken: string | null): void {
  if (!isClient()) return;
  localStorage.setItem(TOKEN_INTEGRITY_MARKER_KEY, computeTokenIntegrityMarker(accessToken, refreshToken));
}

function isStoredTokenIntegrityValid(accessToken: string, refreshToken: string | null): boolean {
  if (!isClient()) return false;

  const currentMarker = computeTokenIntegrityMarker(accessToken, refreshToken);
  const storedMarker = localStorage.getItem(TOKEN_INTEGRITY_MARKER_KEY);

  // Backward compatibility for sessions created before marker rollout.
  if (!storedMarker) {
    setStoredTokenIntegrityMarker(accessToken, refreshToken);
    return true;
  }

  return storedMarker === currentMarker;
}

function isStoredTokenSetValid(accessToken: string | null, refreshToken: string | null): boolean {
  // Verify access token exists and is not expired
  if (!accessToken || getJwtExpiryTime(accessToken) === null) {
    return false;
  }

  // Check token integrity marker to prevent corruption
  if (!isStoredTokenIntegrityValid(accessToken, refreshToken)) {
    return false;
  }

  // If there's no refresh token, access token alone is sufficient
  if (!refreshToken) {
    return true;
  }

  // Verify refresh token is not expired
  if (getJwtExpiryTime(refreshToken) === null) {
    return false;
  }

  // Note: We do NOT check identity compatibility here
  // because tokens can come from different origins (e.g., user switches via switch token)
  // The backend validation of these tokens is the source of truth
  return true;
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
  const refreshExp = normalizedRefreshToken ? getJwtExpiryTime(normalizedRefreshToken) : null;
  if (
    accessExp === null ||
    (normalizedRefreshToken && refreshExp === null)
    // Note: identity-compatibility is intentionally NOT checked here.
    // Tokens can come from different origins (e.g. Yii switch token).
    // The backend is the source of truth for token validity.
  ) {
    invalidateClientAuthSession();
    return;
  }

  runtimeAccessTokenSnapshot = normalizedAccessToken;
  runtimeRefreshTokenSnapshot = normalizedRefreshToken;

  localStorage.setItem(SESSION_ACCESS_TOKEN_KEY, normalizedAccessToken);
  if (normalizedRefreshToken) {
    localStorage.setItem(SESSION_REFRESH_TOKEN_KEY, normalizedRefreshToken);
  } else {
    localStorage.removeItem(SESSION_REFRESH_TOKEN_KEY);
  }

  // Remove temporary keys from earlier migration so only one token entry exists.
  localStorage.removeItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
  localStorage.removeItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);
  setStoredTokenIntegrityMarker(normalizedAccessToken, normalizedRefreshToken || null);

  // Keep only non-sensitive auth marker cookie for route guards.
  document.cookie = 'authToken=true; path=/; SameSite=Lax';
  emitAuthStateChanged();
}

/**
 * Get access token
 */
export function getAccessToken(): string | null {
  if (!isClient()) return null;

  const token = getStoredAccessTokenRaw();
  if (!token) return null;

  // Local storage is shared across tabs. When another tab rotates tokens or switches users,
  // accept the new tokens if they're structurally valid.
  if (runtimeAccessTokenSnapshot && token !== runtimeAccessTokenSnapshot) {
    const refreshToken = getStoredRefreshTokenRaw();
    // Validate structural validity: both tokens must have valid expiry
    // Don't reject based on user ID mismatch - that's expected during user switches
    const accessValid = token && getJwtExpiryTime(token) !== null;
    const refreshValid = !refreshToken || getJwtExpiryTime(refreshToken) !== null;
    
    if (!accessValid || !refreshValid) {
      // Tokens are structurally invalid, clear them
      runtimeAccessTokenSnapshot = null;
      runtimeRefreshTokenSnapshot = null;
      return null;
    }

    // Update snapshots to match the new tokens from storage
    // This handles both token rotation and user switches via auto-login
    runtimeAccessTokenSnapshot = token;
    runtimeRefreshTokenSnapshot = refreshToken;
  }

  if (!runtimeAccessTokenSnapshot) {
    runtimeAccessTokenSnapshot = token;
  }

  if (getJwtExpiryTime(token) === null) {
    runtimeAccessTokenSnapshot = null;
    return null;
  }

  return token;
}

/**
 * Get refresh token
 */
export function getRefreshToken(): string | null {
  if (!isClient()) return null;

  const token = getStoredRefreshTokenRaw();

  if (!token) return null;

  if (runtimeRefreshTokenSnapshot && token !== runtimeRefreshTokenSnapshot) {
    const accessToken = getStoredAccessTokenRaw();
    // Validate structural validity: both tokens must have valid expiry
    // Don't reject based on user ID mismatch - that's expected during user switches
    const accessValid = accessToken && getJwtExpiryTime(accessToken) !== null;
    const refreshValid = token && getJwtExpiryTime(token) !== null;
    
    if (!accessValid || !refreshValid) {
      // Tokens are structurally invalid, clear them
      runtimeAccessTokenSnapshot = null;
      runtimeRefreshTokenSnapshot = null;
      return null;
    }

    // Update snapshots to match the new tokens from storage
    // This handles both token rotation and user switches via auto-login
    runtimeRefreshTokenSnapshot = token;
    runtimeAccessTokenSnapshot = accessToken;
  }

  if (!runtimeRefreshTokenSnapshot) {
    runtimeRefreshTokenSnapshot = token;
  }

  if (getJwtExpiryTime(token) === null) {
    runtimeRefreshTokenSnapshot = null;
    return null;
  }

  return token;
}

export function clearAuthTokens(): void {
  if (!isClient()) return;

  runtimeAccessTokenSnapshot = null;
  runtimeRefreshTokenSnapshot = null;

  localStorage.removeItem(SESSION_ACCESS_TOKEN_KEY);
  localStorage.removeItem(SESSION_REFRESH_TOKEN_KEY);
  localStorage.removeItem(LEGACY_TEMP_ACCESS_TOKEN_KEY);
  localStorage.removeItem(LEGACY_TEMP_REFRESH_TOKEN_KEY);
  localStorage.removeItem(TOKEN_INTEGRITY_MARKER_KEY);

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
  unlockSession();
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

  if (!isStoredTokenSetValid(accessToken, refreshToken)) return false;

  const hasValidRefreshToken = !refreshToken || !isJwtExpired(refreshToken);

  return (
    Boolean(accessToken) &&
    !isJwtExpired(accessToken) &&
    hasValidRefreshToken &&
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

  const fallbackUser = getUser<{ id?: unknown; user_id?: unknown; userId?: unknown; username?: string }>();
  const fallbackUsername = fallbackUser?.username;
  const fallbackUserId = normalizeIdentityValue(
    fallbackUser?.id ?? fallbackUser?.user_id ?? fallbackUser?.userId,
  );
  runtimeSessionLocked = true;
  runtimeLockedUserId = fallbackUserId;
  runtimeLockedUsername = username ?? fallbackUsername ?? null;
  runtimeLockedRedirectPath = redirectPath || '/';
  persistLockSessionState({
    locked: true,
    userId: runtimeLockedUserId ?? undefined,
    username: runtimeLockedUsername ?? undefined,
    redirectPath: runtimeLockedRedirectPath,
  });
  emitLockSessionSyncSignal({
    locked: true,
    userId: runtimeLockedUserId ?? undefined,
    username: runtimeLockedUsername ?? undefined,
    redirectPath: runtimeLockedRedirectPath,
  });

  // Backward compatibility cleanup for old storage-backed lock implementation.
  sessionStorage.removeItem(LOCKED_SESSION_KEY);
  sessionStorage.removeItem(LOCKED_USERNAME_KEY);
  sessionStorage.removeItem(LOCKED_REDIRECT_PATH_KEY);
  emitSessionLockChanged();
}
// clear session lock without clearing auth tokens (used for lock screen)
export function unlockSession(): void {
  if (!isClient()) return;

  runtimeSessionLocked = false;
  runtimeLockedUserId = null;
  runtimeLockedUsername = null;
  runtimeLockedRedirectPath = '/';
  persistLockSessionState({ locked: false });
  emitLockSessionSyncSignal({
    locked: false,
    redirectPath: '/',
  });

  // Backward compatibility cleanup for old storage-backed lock implementation.
  sessionStorage.removeItem(LOCKED_SESSION_KEY);
  sessionStorage.removeItem(LOCKED_USERNAME_KEY);
  sessionStorage.removeItem(LOCKED_REDIRECT_PATH_KEY);
  emitSessionLockChanged();
}

// Check if session is currently locked
export function isSessionLocked(): boolean {
  if (!isClient()) return false;
  return runtimeSessionLocked;
}

// Get the username associated with the locked session (if any)
export function getLockedUsername(): string | null {
  if (!isClient()) return null;
  return runtimeLockedUsername;
}

// Get the user ID associated with the locked session (if any)
export function getLockedUserId(): string | null {
  if (!isClient()) return null;
  return runtimeLockedUserId;
}

// Get the redirect path to navigate to after unlocking (if any)
export function getLockedRedirectPath(): string {
  if (!isClient()) return '/';
  return runtimeLockedRedirectPath || '/';
}

export async function hydrateSessionLockState(): Promise<boolean> {
  if (!isClient()) return false;

  if (hasHydratedLockStateFromServer) {
    emitSessionLockChanged();
    return runtimeSessionLocked;
  }

  try {
    const response = await fetch(getLockSessionApiUrl(), {
      method: 'GET',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({} as Record<string, unknown>));
    const resolvedData =
      isEncryptionEnabled() && typeof data?.payload === 'string'
        ? decryptIfEnabled<Record<string, unknown>>(data.payload)
        : data;

    const lockData = resolvedData && typeof resolvedData === 'object'
      ? resolvedData
      : data;

    applyLockStatePayload({
      locked: lockData?.locked === true,
      userId: normalizeIdentityValue(lockData?.userId) ?? undefined,
      username: typeof lockData?.username === 'string' ? lockData.username : undefined,
      redirectPath: typeof lockData?.redirectPath === 'string' ? lockData.redirectPath : '/',
    });
  } catch {
    // Keep existing runtime value on hydration failures.
  } finally {
    hasHydratedLockStateFromServer = true;
  }

  emitSessionLockChanged();
  return runtimeSessionLocked;
}

export function applyLockSessionSyncPayload(rawPayload: unknown): boolean {
  if (!isClient() || !rawPayload || typeof rawPayload !== 'object') {
    return false;
  }

  const rawRecord = rawPayload as Record<string, unknown>;

  let payload: Partial<LockSessionSyncPayload> | null = null;

  if (rawRecord.encrypted === true && typeof rawRecord.payload === 'string') {
    try {
      const decryptedPayload = decryptIfEnabled<unknown>(rawRecord.payload);
      payload = decryptedPayload && typeof decryptedPayload === 'object'
        ? decryptedPayload
        : null;
    } catch {
      payload = null;
    }
  } else if (rawRecord.payload && typeof rawRecord.payload === 'object') {
    payload = rawRecord.payload as Partial<LockSessionSyncPayload>;
  } else {
    payload = rawRecord as Partial<LockSessionSyncPayload>;
  }

  if (!payload) {
    return false;
  }

  if (typeof payload.locked !== 'boolean') {
    return false;
  }

  applyLockStatePayload(payload);
  emitSessionLockChanged();
  return true;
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
export const LOCK_SESSION_SYNC_EVENT_KEY = LOCK_SESSION_SYNC_KEY;

export function syncAuthCookies(): void {
  if (!isClient()) return;
  // Switch bridge: keep Yii-compatible auth cookies synchronized with current token.
  syncSwitchBridgeAuth(getAccessToken());
}
