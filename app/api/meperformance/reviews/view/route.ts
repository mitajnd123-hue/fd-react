import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendReviewViewResponse {
  data: unknown;
  message?: string;
}

const getToken = (request: NextRequest): string | null => {
  const authHeader = request.headers.get('authorization');
  const bearer = authHeader?.replace('Bearer ', '').trim();
  const cookieToken = request.cookies.get('access_token')?.value;
  return bearer || cookieToken || null;
};

const respondWithBackendPayload = (backendResponse: BackendReviewViewResponse | Record<string, unknown>) => {
  const payload = (backendResponse as BackendReviewViewResponse)?.data ?? backendResponse;

  if (payload === null || typeof payload === 'undefined') {
    throw new ApiError('Invalid response from upstream me performance detail API', 502);
  }

  return NextResponse.json(
    successResponse(
      encryptIfEnabled(payload),
      (backendResponse as BackendReviewViewResponse)?.message || 'Me performance review detail fetched successfully'
    ),
    { status: 200 }
  );
};

export async function GET(request: NextRequest) {
  try {
    const token = getToken(request) || '';

    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const rid = new URL(request.url).searchParams.get('rid')?.trim() || '';
    if (!rid) {
      return NextResponse.json(errorResponse('Review id is required', 400), { status: 400 });
    }

    const params = new URLSearchParams({ rid });
    const backendResponse = await httpClient.get<BackendReviewViewResponse | Record<string, unknown>>(
      `${BACKEND_API_ENDPOINTS.MEPERFORMANCE.REVIEWS_LIST_VIEW}?${params.toString()}`,
      { token }
    );

    return respondWithBackendPayload(backendResponse);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch me performance review detail', 500),
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request) || '';

    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const body = await request.json();
    const rid = String(body?.rid ?? '').trim();
    if (!rid) {
      return NextResponse.json(errorResponse('Review id is required', 400), { status: 400 });
    }

    const backendResponse = await httpClient.post<BackendReviewViewResponse | Record<string, unknown>>(
      BACKEND_API_ENDPOINTS.MEPERFORMANCE.REVIEWS_LIST_VIEW,
      { rid },
      { token }
    );

    return respondWithBackendPayload(backendResponse);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch me performance review detail', 500),
      { status: 500 }
    );
  }
}

