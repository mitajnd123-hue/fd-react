import { NextRequest, NextResponse } from 'next/server';
import { ApiError } from '@/utils/httpClient';
import { errorResponse } from '@/utils/apiResponseHelpers';

/**
 * Standard error handler for API routes
 */
export function handleApiError(error: unknown, defaultMessage: string = 'Internal Server Error') {
  console.error(`API Error: ${defaultMessage}`, error);

  if (error instanceof ApiError) {
    return NextResponse.json(
      errorResponse(error.message, error.statusCode, error.errors),
      { status: error.statusCode || 500 }
    );
  }

  const message = error instanceof Error ? error.message : defaultMessage;
  return NextResponse.json(
    errorResponse(message, 500),
    { status: 500 }
  );
}

/**
 * Extracts the bearer token from the request headers
 */
export function getBearerToken(request: NextRequest): string {
  const authHeader = request.headers.get('authorization');
  return authHeader?.replace('Bearer ', '') || '';
}

/**
 * Validates that a token exists or returns an error response
 */
export function validateAuth(request: NextRequest) {
  const token = getBearerToken(request);
  if (!token) {
    return { 
      token: null, 
      errorResponse: NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      )
    };
  }
  return { token, errorResponse: null };
}
