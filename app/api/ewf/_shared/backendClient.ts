import { NextRequest, NextResponse } from 'next/server';
import { ApiError, httpClient } from '@/utils/httpClient';
import { errorResponse, successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { validateAuth } from '@/utils/apiRouteUtils';

type EwfAuthOptions = {
  normalizeErrorStatusTo200?: boolean;
};

export async function withEwfAuth<T>(
  request: NextRequest,
  handler: (token: string) => Promise<{ data?: T; message?: string } | T>,
  fallbackMessage: string,
  statusCode = 200,
  options: EwfAuthOptions = {},
) {
  const { token, errorResponse: authError } = validateAuth(request);
  if (authError) return authError;

  try {
    const backendResponse = await handler(token);

    const payload = (backendResponse as { data?: T }).data ?? (backendResponse as T);
    const message = (backendResponse as { message?: string }).message || fallbackMessage;

    return NextResponse.json(successResponse(encryptIfEnabled(payload), message), { status: statusCode });
  } catch (error) {
    if (error instanceof ApiError) {
      const responseStatus = options.normalizeErrorStatusTo200 ? 200 : error.statusCode || 500;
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
