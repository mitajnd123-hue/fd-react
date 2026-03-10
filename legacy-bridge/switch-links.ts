import { encryptSwitchPayload, SwitchTokenPayload } from './crypto';
import type { User } from '@/types/auth.types';

export function buildNextToYiiSwitchLoginUrl(
  yiiBaseUrl: string,
  redirectPath: string,
  payload: SwitchTokenPayload,
): string {
  const data = {
    user_id: payload.user_id,
    username: payload.username,
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    timestamp: payload.timestamp,
  };
  const token = encryptSwitchPayload(data);
  const url = new URL('/switch/login', yiiBaseUrl);
  url.searchParams.set('token', token);
  url.searchParams.set('redirect', redirectPath.startsWith('/') ? redirectPath : `/${redirectPath}`);
  return url.toString();
}

function resolveLegacyUserId(user?: Pick<User, 'id' | 'emp_number'>): number | null {
  if (!user) return null;

  const candidates: Array<number | string | undefined> = [user.id, user.emp_number];
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
      return candidate;
    }

    if (typeof candidate === 'string') {
      const parsed = Number(candidate);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }

  return null;
}

function buildLegacyFallbackUrl(yiiBaseUrl: string, redirectPath: string): string {
  const normalizedRedirect = redirectPath.startsWith('/') ? redirectPath : `/${redirectPath}`;
  if (!yiiBaseUrl) return normalizedRedirect;

  try {
    return new URL(normalizedRedirect, yiiBaseUrl).toString();
  } catch {
    return normalizedRedirect;
  }
}

export function buildLegacyAutoLoginUrl({
  yiiBaseUrl,
  redirectPath,
  user,
  accessToken,
  refreshToken,
}: {
  yiiBaseUrl: string;
  redirectPath: string;
  user?: User | null;
  accessToken?: string | null;
  refreshToken?: string | null;
}): string {
  const fallbackUrl = buildLegacyFallbackUrl(yiiBaseUrl, redirectPath);
  if (!yiiBaseUrl || !accessToken || !user?.username) {
    return fallbackUrl;
  }

  const userId = resolveLegacyUserId(user);
  if (!userId) {
    return fallbackUrl;
  }

  try {
    return buildNextToYiiSwitchLoginUrl(yiiBaseUrl, redirectPath, {
      user_id: userId,
      username: user.username,
      timestamp: Math.floor(Date.now() / 1000),
      access_token: accessToken,
      refresh_token: refreshToken || undefined,
      user,
    });
  } catch {
    return fallbackUrl;
  }
}
