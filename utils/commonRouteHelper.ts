import { decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

// ── Shared response shape ─────────────────────────────────────────────────────

export interface BackendApiResponse {
  status: string;
  message: string;
  code: number;
  data: any;
}

// ── String helpers ────────────────────────────────────────────────────────────

/** Trims a value if it is a string; returns '' otherwise. */
export const toTrimmedString = (value: any): string =>
  typeof value === 'string' ? value.trim() : '';

// ── Number helpers ────────────────────────────────────────────────────────────

/**
 * Returns the number if it is positive and finite; returns 0 otherwise.
 * Use for optional positive integer / decimal fields.
 */
export const toOptionalNumber = (value: any): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return parsed;
};

/**
 * Returns the truncated integer string when the value is a positive integer;
 * returns '' otherwise. Use for query / payload integer string fields.
 */
export const toOptionalPositiveIntString = (value: any): string => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return '';
  return String(Math.trunc(parsed));
};

/**
 * Returns the number (or 0 when null/undefined/non-finite).
 * Use for nullable numeric fields (e.g. min_bid, min_player).
 */
export const toNullableNumber = (value: any): number => {
  if (value == null) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Same as toNullableNumber but truncates to integer.
 * Use for nullable integer fields (e.g. max_player_per_team).
 */
export const toNullableInt = (value: any): number =>
  Math.trunc(toNullableNumber(value));

// ── Year normalisation ────────────────────────────────────────────────────────

/**
 * Converts display year "2024-2025" → backend code "202425".
 * Passes through already-normalised values unchanged.
 */
export const normalizeYearForBackend = (value: string): string => {
  const year = value.trim();
  if (!year) return '';
  const displayMatch = year.match(/^(\d{4})-(\d{4})$/);
  if (displayMatch) {
    return `${displayMatch[1]}${displayMatch[2].slice(2)}`;
  }
  return year;
};

// ── Encryption / decryption ───────────────────────────────────────────────────

/**
 * Generic body parser that decrypts when encryption is enabled.
 * Returns `null` if the payload is present but cannot be decrypted.
 */
export const parseBodyInput = <T extends { payload?: string }>(body: T): T | null => {
  if (!isEncryptionEnabled()) return body;
  if (!body?.payload) return null;

  try {
    const decrypted = decryptIfEnabled(body.payload);
    if (typeof decrypted === 'string') return null;
    return decrypted as T;
  } catch {
    return null;
  }
};
