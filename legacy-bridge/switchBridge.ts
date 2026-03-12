import type { User } from '@/types/auth.types';
import { decryptSwitchPayload, type SwitchTokenPayload } from './crypto';
import { buildLegacyAutoLoginUrl } from './switch-links';
import { isLegacyPath, syncLegacyAuth } from './utils';

// Centralized switch bridge APIs used by middleware, UI navigation, and auth flows.

// Ensures every Yii destination path is absolute before URL construction.
function normalizePath(path: string): string {
  if (!path) return '/';
  return path.startsWith('/') ? path : `/${path}`;
}

// Normalizes query fragments so downstream URL builders can append safely.
function normalizeSearch(search: string): string {
  if (!search) return '';
  return search.startsWith('?') ? search : `?${search}`;
}

export function isSwitchBridgeEnabled(): boolean {
  // Single runtime toggle for all switch bridge behavior.
  return process.env.SWITCH_TO_YII_ENABLED === 'TRUE';
}

export function getYiiBaseUrl(): string {
  // Single source for Yii host, used by both redirects and switch-link builders.
  return (process.env.BACKEND_URL || '').replace(/\/$/, '');
}

export function isYiiLegacyPath(path: string): boolean {
  // Short-circuit all Yii routing decisions when switch bridge is disabled.
  if (!isSwitchBridgeEnabled()) {
    return false;
  }

  return isLegacyPath(path);
}

export function buildYiiUrl(path: string, search = ''): string {
  // Converts an app path into a full Yii URL so callers never concatenate URLs manually.
  const normalizedPath = normalizePath(path);
  const normalizedSearch = normalizeSearch(search);
  const yiiBaseUrl = getYiiBaseUrl();

  if (!yiiBaseUrl) {
    return `${normalizedPath}${normalizedSearch}`;
  }

  try {
    const url = new URL(normalizedPath, yiiBaseUrl);
    url.search = normalizedSearch;
    return url.toString();
  } catch {
    return `${yiiBaseUrl}${normalizedPath}${normalizedSearch}`;
  }
}

export function buildYiiAutoLoginUrl({
  redirectPath,
  user,
  accessToken,
  refreshToken,
}: {
  redirectPath: string;
  user?: User | null;
  accessToken?: string | null;
  refreshToken?: string | null;
}): string {
  // Delegates tokenized Next.js -> Yii login URL generation to one shared helper.
  return buildLegacyAutoLoginUrl({
    yiiBaseUrl: getYiiBaseUrl(),
    redirectPath,
    user,
    accessToken,
    refreshToken,
  });
}

export function redirectToYii(path: string): void {
  // Client-side failover helper used when a route should leave Next.js and open in Yii.
  if (typeof window === 'undefined') return;
  window.location.assign(buildYiiUrl(path));
}

export function syncSwitchBridgeAuth(accessToken: string | null): void {
  // Keeps Yii-compatible auth cookies aligned with current Next.js auth state.
  syncLegacyAuth(accessToken);
}

export function decodeIncomingSwitchToken(token: string): SwitchTokenPayload | null {
  // Reject incoming Yii switch tokens when switch bridge is disabled.
  if (!isSwitchBridgeEnabled()) {
    return null;
  }

  return decryptSwitchPayload(token);
}