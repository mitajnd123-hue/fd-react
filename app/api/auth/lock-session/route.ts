import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

const COOKIE_LOCKED_STATE = 'lock_session_state';

type LockPayload = {
  locked: boolean;
  userId: string | null;
  username: string | null;
  redirectPath: string;
};

function getLockCookieSecret(): string {
  return process.env.LOCK_SESSION_SECRET || process.env.NEXTAUTH_SECRET || 'dev-lock-session-secret';
}

function toBase64Url(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function fromBase64Url(value: string): string {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function signPart(part: string): string {
  return createHmac('sha256', getLockCookieSecret()).update(part).digest('base64url');
}

function encodeLockState(payload: LockPayload): string {
  const part = toBase64Url(JSON.stringify(payload));
  const signature = signPart(part);
  return `${part}.${signature}`;
}

function decodeLockState(cookieValue: string | undefined): LockPayload | null {
  if (!cookieValue) return null;

  const [part, signature] = cookieValue.split('.');
  if (!part || !signature) {
    return null;
  }

  const expectedSignature = signPart(part);
  const provided = Buffer.from(signature, 'utf8');
  const expected = Buffer.from(expectedSignature, 'utf8');

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(part)) as Partial<LockPayload>;
    return {
      locked: parsed.locked === true,
      userId: typeof parsed.userId === 'string' && parsed.userId ? parsed.userId : null,
      username: typeof parsed.username === 'string' && parsed.username ? parsed.username : null,
      redirectPath:
        typeof parsed.redirectPath === 'string' && parsed.redirectPath.trim().length > 0
          ? parsed.redirectPath
          : '/',
    };
  } catch {
    return null;
  }
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

function jsonResponse(payload: Record<string, unknown>) {
  if (!isEncryptionEnabled()) {
    return NextResponse.json(payload);
  }

  const encryptedPayload = encryptIfEnabled(payload);

  if (typeof encryptedPayload !== 'string') {
    return NextResponse.json(payload);
  }

  return NextResponse.json({
    success: true,
    payload: encryptedPayload,
  });
}

export async function GET(request: NextRequest) {
  const rawCookie = request.cookies.get(COOKIE_LOCKED_STATE)?.value;
  const decoded = decodeLockState(rawCookie);

  // Fail-safe: if a lock cookie exists but signature is invalid, keep session locked.
  const locked = decoded ? decoded.locked : Boolean(rawCookie);
  const userId = decoded?.userId ?? null;
  const username = decoded?.username ?? null;
  const redirectPath = decoded?.redirectPath || '/';

  return jsonResponse({
    success: true,
    locked,
    userId,
    username,
    redirectPath,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({} as Record<string, unknown>));
  const encryptionEnabled = isEncryptionEnabled();

  let requestData = body;

  if (encryptionEnabled && typeof body?.payload === 'string') {
    try {
      const decrypted = decryptIfEnabled<Record<string, unknown>>(body.payload);
      if (decrypted && typeof decrypted === 'object') {
        requestData = decrypted;
      }
    } catch {
      requestData = {} as Record<string, unknown>;
    }
  }

  const locked = requestData?.locked === true;
  const userId = typeof requestData?.userId === 'string' ? requestData.userId : '';
  const username = typeof requestData?.username === 'string' ? requestData.username : '';
  const redirectPath = typeof requestData?.redirectPath === 'string' ? requestData.redirectPath : '/';

  const response = jsonResponse({ success: true, locked });
  const cookieOptions = getCookieOptions();

  if (locked) {
    const signedValue = encodeLockState({
      locked: true,
      userId: userId || null,
      username: username || null,
      redirectPath: redirectPath || '/',
    });

    response.cookies.set(COOKIE_LOCKED_STATE, signedValue, cookieOptions);

    // Clear legacy lock cookies from older implementation.
    response.cookies.set('session_locked', '', { ...cookieOptions, maxAge: 0 });
    response.cookies.set('locked_username', '', { ...cookieOptions, maxAge: 0 });
    response.cookies.set('locked_redirect_path', '', { ...cookieOptions, maxAge: 0 });
    return response;
  }

  response.cookies.set(COOKIE_LOCKED_STATE, '', { ...cookieOptions, maxAge: 0 });
  response.cookies.set('session_locked', '', { ...cookieOptions, maxAge: 0 });
  response.cookies.set('locked_username', '', { ...cookieOptions, maxAge: 0 });
  response.cookies.set('locked_redirect_path', '', { ...cookieOptions, maxAge: 0 });

  return response;
}
