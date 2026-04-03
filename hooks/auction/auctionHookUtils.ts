/** Shared utility functions for auction hooks.*/

import { getAccessToken } from '@/utils/auth';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

// ==================== ROUTES ====================

export const AUCTION_CONFIGURATION_ROUTES = {
  list: '/auction/config',
  edit: '/auction/config/edit',
} as const;

export const AUCTION_CATEGORY_ROUTES = {
  list: '/act-category',
  create: '/act-category/create',
  view: '/act-category/view',
  update: '/act-category/update',
} as const;

export const AUCTION_PLAYER_ROUTES = {
  list: '/auction/players',
  add: '/auction/players/add',
} as const;

export const ACTIVITY_TEAM_ROUTES = {
  list: '/act-year-team',
  players: '/act-year-team/players',
  edit: '/act-year-team/edit',
} as const;

// ==================== DIRECT-ACCESS GUARD ====================

/** Single message shown whenever a user lands on a guarded page without valid context. */
export const AUCTION_INVALID_ACCESS_MSG =
  'Invalid page access. Please use the action buttons to navigate.';

const AUCTION_GUARD_ALERT_KEY = '__auction_guard_alert__';

/**
 * Persists a guard alert message in sessionStorage so it survives the
 * client-side navigation and can be displayed on the landing list page.
 */
export function setAuctionGuardAlert(message: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(AUCTION_GUARD_ALERT_KEY, message);
  } catch { /* ignore */ }
}

/**
 * Reads and removes the pending guard alert from sessionStorage.
 * Returns null when nothing is stored.
 */
export function consumeAuctionGuardAlert(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const msg = sessionStorage.getItem(AUCTION_GUARD_ALERT_KEY);
    if (msg) sessionStorage.removeItem(AUCTION_GUARD_ALERT_KEY);
    return msg;
  } catch {
    return null;
  }
}

// ==================== AUTH HELPERS ====================

/** Builds standard auth headers for auction API requests. */
export const getAuctionHeaders = (): Record<string, string> => {
  const token = getAccessToken() || '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

// ==================== RESPONSE HELPERS ====================

/**
 * Extracts a human-readable error message from a failed HTTP response body.
 * Falls back to the provided `fallback` string when the body cannot be parsed.
 */
export const getAuctionErrorMessage = async (
  response: Response,
  fallback: string,
): Promise<string> => {
  try {
    const json = await response.json();
    return json?.message || fallback;
  } catch {
    return fallback;
  }
};

/** Resolves a user-safe message from any thrown error value. */
export const getAuctionMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
};

/**
 * Extracts a readable API error string from backend objects with
 * optional `errors` and/or `message` fields.
 */
export const getAuctionApiErrorMessage = (result: unknown, fallback: string): string => {
  if (!result || typeof result !== 'object') return fallback;

  const obj = result as { errors?: unknown; message?: unknown };
  const validationMessage = parseValidationErrors(obj.errors as Record<string, string[]> | undefined);
  if (validationMessage) return validationMessage;

  if (typeof obj.message === 'string' && obj.message.trim()) {
    return obj.message;
  }

  return fallback;
};

/**
 * Extracts and decrypts data from a mixed API response format.
 * Supports both `{ success, data }` and `{ code, data }` response shapes.
 * Throws an Error when the response indicates failure or data is absent.
 */
export function extractAuctionCleanData<T>(json: Record<string, unknown>): T {
  if (typeof (json as { success?: boolean }).success === 'boolean') {
    const wrapped = json as { success: boolean; data?: unknown; message?: string };
    if (!wrapped.success || wrapped.data === undefined || wrapped.data === null) {
      throw new Error(wrapped.message || 'Request failed');
    }
    return decryptIfEnabled(wrapped.data) as T;
  }

  if (typeof (json as { code?: number }).code === 'number') {
    const wrapped = json as { code: number; data?: unknown; message?: string };
    if (wrapped.code !== 200 || wrapped.data === undefined || wrapped.data === null) {
      throw new Error(wrapped.message || 'Request failed');
    }
    return decryptIfEnabled(wrapped.data) as T;
  }

  return decryptIfEnabled(json) as T;
}

// ==================== VALUE NORMALIZERS ====================

/**
 * Normalizes a display-year string ("2023-2024") to the backend format ("202324").
 * Returns the original value unchanged when it does not match the pattern.
 */
export const normalizeYearForBackend = (value: string): string => {
  const year = value.trim();
  const match = year.match(/^(\d{4})-(\d{4})$/);
  if (!match) return year;
  return `${match[1]}${match[2].slice(2)}`;
};

/**
 * Converts a string to a number.
 * Returns `null` for blank strings or non-finite values (e.g. "abc", "").
 */
export const convertToNullableNumber = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

// ==================== ENCRYPTION HELPERS ====================

/**
 * Encrypts `payload` when encryption is enabled and wraps it as `{ payload: "..." }`.
 * Returns the plain payload object unchanged when encryption is disabled.
 * Throws when encryption is enabled but produces a non-string.
 */
export const buildEncryptedBody = (payload: unknown, context = 'payload'): unknown => {
  const encryptionEnabled = isEncryptionEnabled();
  if (!encryptionEnabled) return payload;
  const encrypted: string | object = encryptIfEnabled(payload) as string | object;
  if (typeof encrypted !== 'string') {
    throw new Error(`Failed to encrypt ${context}`);
  }
  return { payload: encrypted };
};