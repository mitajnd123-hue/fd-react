import { NextRequest, NextResponse } from 'next/server';
import { ApiError, httpClient } from '@/utils/httpClient';
import { errorResponse, successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';

type EwfAuthOptions = {
  normalizeErrorStatusTo200?: boolean;
};

function getBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  return authHeader?.replace('Bearer ', '') || null;
}

export async function withEwfAuth<T>(
  request: NextRequest,
  handler: (token: string) => Promise<{ data?: T; message?: string } | T>,
  fallbackMessage: string,
  statusCode = 200,
  options: EwfAuthOptions = {},
) {
  const normalizeErrorStatusTo200 = options.normalizeErrorStatusTo200 ?? false;

  try {
    const token = getBearerToken(request);
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const backendResponse = await handler(token);

    const payload = (backendResponse as { data?: T }).data ?? (backendResponse as T);
    const message = (backendResponse as { message?: string }).message || fallbackMessage;

    return NextResponse.json(successResponse(encryptIfEnabled(payload), message), { status: statusCode });
  } catch (error) {
    if (error instanceof ApiError) {
      const responseStatus = normalizeErrorStatusTo200 ? 200 : error.statusCode || 500;
      return NextResponse.json(errorResponse(error.message, error.statusCode, error.errors), {
        status: responseStatus,
      });
    }

    return NextResponse.json(errorResponse(fallbackMessage, 500), { status: 500 });
  }
}

export async function ewfGet<T>(path: string, token: string) {
  return httpClient.get<T>(path, { token });
}

export async function ewfPost<T>(path: string, token: string, body: unknown = {}) {
  return httpClient.post<T>(path, body, { token });
}
