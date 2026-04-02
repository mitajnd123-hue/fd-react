import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface BackendReviewsResponse {
  data: unknown;
  message?: string;
}

/**
 * GET - Fetch me performance Reviews list
 */
export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const params = new URLSearchParams();

    searchParams.forEach((value, key) => {
      const normalizedValue = value?.trim();
      if (normalizedValue) {
        params.set(key, normalizedValue);
      }
    });

    const endpoint = params.toString()
      ? `${BACKEND_API_ENDPOINTS.MEPERFORMANCE.REVIEWS_LIST}?${params.toString()}`
      : BACKEND_API_ENDPOINTS.MEPERFORMANCE.REVIEWS_LIST;

    const backendResponse = await httpClient.get<BackendReviewsResponse | Record<string, unknown>>(
      endpoint,
      { token: token || '' }
    );

    const payload = (backendResponse as BackendReviewsResponse)?.data ?? backendResponse;

    if (payload === null || typeof payload === 'undefined') {
      return handleApiError(new Error('Invalid response from upstream me performance API'), 'Upstream error');
    }

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(payload),
        (backendResponse as BackendReviewsResponse)?.message || 'Me performance Reviews list fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch me performance Reviews data');
  }
}
