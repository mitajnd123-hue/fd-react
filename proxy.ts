import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from "next/server";
import { locales, defaultLocale } from '@/i18n/config';
import { buildYiiUrl, isYiiLegacyPath } from '@/legacy-bridge';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'never'
});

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

function isJwtExpired(token: string | undefined): boolean {
  if (!token) return true;

  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  // Add 5 second buffer to catch expiry before it actually happens
  return payload.exp <= (now + 5);
}

function clearAuthCookies(response: NextResponse, cookiePath: string) {
  const paths = new Set<string>(['/', cookiePath || '/']);
  for (const path of paths) {
    response.cookies.set('authToken', '', { path, maxAge: 0 });
    response.cookies.set('access_token', '', { path, maxAge: 0 });
    response.cookies.set('refresh_token', '', { path, maxAge: 0 });
    response.cookies.set('userRole', '', { path, maxAge: 0 });
  }
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const basePath = req.nextUrl.basePath || "";
  const envBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const effectiveBasePath = basePath || envBasePath || "";
  const normalizedPath =
    !basePath && envBasePath && pathname.startsWith(envBasePath)
      ? pathname.slice(envBasePath.length) || "/"
      : pathname;

  const loginPath = `${effectiveBasePath}/login`;
  const appRootPath = effectiveBasePath || "/";
  const basePathWithSlash = effectiveBasePath ? `${effectiveBasePath}/` : "/";
  const plainLoginPath = "/login";
  const plainForgotPasswordPath = "/forgot-password";
  const plainResetPasswordPath = "/reset-password";
  const plainForgotLockPinPath = "/forgot-lock-pin";
  const plainEncryptDecryptToolPath = "/encrypt-decrypt-tool";
  const forgotPasswordPath = `${effectiveBasePath}/forgot-password`;
  const resetPasswordPath = `${effectiveBasePath}/reset-password`;
  const forgotLockPinPath = `${effectiveBasePath}/forgot-lock-pin`;
  const encryptDecryptToolPath = `${effectiveBasePath}/encrypt-decrypt-tool`;
  const fullPath = `${effectiveBasePath}${normalizedPath}` || normalizedPath;
  const isPublicAssetPath =
    pathname.startsWith('/_next') ||
    pathname.startsWith('/__nextjs_') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/nifty') ||
    pathname.startsWith('/assets') ||
    pathname.startsWith('/uploads') ||
    normalizedPath.startsWith('/uploads') ||
    (effectiveBasePath ? pathname.startsWith(`${effectiveBasePath}/uploads`) : false) ||
    pathname === '/favicon.ico';

  const authToken = req.cookies.get("authToken")?.value;
  const accessToken = req.cookies.get("access_token")?.value;
  const switchToken = req.nextUrl.searchParams.get('token');

  if (!basePath && envBasePath && pathname.startsWith('/__nextjs_')) {
    const url = req.nextUrl.clone();
    url.pathname = `${envBasePath}${pathname}`;
    return NextResponse.rewrite(url);
  }

  if (isPublicAssetPath) {
    return NextResponse.next();
  }

  const isAuthPage =
    pathname === loginPath ||
    pathname === plainLoginPath ||
    pathname === forgotPasswordPath ||
    pathname === plainForgotPasswordPath ||
    pathname === resetPasswordPath ||
    pathname === plainResetPasswordPath ||
    pathname === forgotLockPinPath ||
    pathname === plainForgotLockPinPath ||
    pathname === encryptDecryptToolPath ||
    pathname === plainEncryptDecryptToolPath ||
    normalizedPath === plainLoginPath ||
    normalizedPath === plainForgotPasswordPath ||
    normalizedPath === plainResetPasswordPath ||
    normalizedPath === plainForgotLockPinPath ||
    normalizedPath === plainEncryptDecryptToolPath;
  const isLoginPage =
    pathname === loginPath ||
    pathname === plainLoginPath ||
    normalizedPath === plainLoginPath;
  const hasLegacyAccessTokenCookie = Boolean(accessToken);
  const tokenExpired = hasLegacyAccessTokenCookie ? isJwtExpired(accessToken) : false;
  const isAuthenticated = authToken === "true";
  const hasIncomingSwitchToken = Boolean(switchToken);

  // Switch bridge: Process incoming switch tokens FIRST, before any auth checks
  // This ensures that a user switching from Yii to Next.js gets priority treatment
  // regardless of whether they have stale auth cookies from a previous session
  if (hasIncomingSwitchToken) {
    const response = intlMiddleware(req);
    response.headers.set('x-pathname', normalizedPath);
    return response;
  }

  if (hasLegacyAccessTokenCookie && tokenExpired && !isAuthPage) {
    // If the new auth system already considers the user authenticated (authToken=true),
    // the stale legacy cookie is a leftover from a previous or Yii session.
    // Clear it silently instead of redirecting the user to the login page.
    if (isAuthenticated) {
      const response = intlMiddleware(req);
      response.cookies.set('access_token', '', { path: '/', maxAge: 0 });
      response.cookies.set('refresh_token', '', { path: '/', maxAge: 0 });
      response.headers.set('x-pathname', normalizedPath);
      return response;
    }
    const response = NextResponse.redirect(new URL(loginPath, req.url));
    clearAuthCookies(response, effectiveBasePath || '/');
    return response;
  }

  if (!isAuthenticated) {
    if (fullPath === '/app' || fullPath === '/app/') {
      return NextResponse.redirect(new URL(loginPath, req.url));
    }
    if ((normalizedPath === "/" || normalizedPath === effectiveBasePath || normalizedPath === basePathWithSlash) && normalizedPath !== plainLoginPath) {
      return NextResponse.redirect(new URL(loginPath, req.url));
    }
    if (!isAuthPage && normalizedPath !== "/favicon.ico") {
      return NextResponse.redirect(new URL(loginPath, req.url));
    }
  }

  if (isAuthenticated && isLoginPage) {
    return NextResponse.redirect(new URL(appRootPath, req.url));
  }

  // Switch bridge: centralized Next.js -> Yii failover routing.
  if (isYiiLegacyPath(normalizedPath)) {
    const destination = buildYiiUrl(normalizedPath, req.nextUrl.search);
    return NextResponse.redirect(new URL(destination));
  }

  const response = intlMiddleware(req);

  response.headers.set("x-pathname", normalizedPath);

  if (isAuthenticated && !isAuthPage) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|assets|nifty|favicon.ico).*)',
  ],
};