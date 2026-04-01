import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendKpiResponse {
  data: unknown;
  message?: string;
}

const getToken = (request: NextRequest): string | null => {
  const authHeader = request.headers.get('authorization');
  const bearer = authHeader?.replace('Bearer ', '').trim();
  const cookieToken = request.cookies.get('access_token')?.value;
  return bearer || cookieToken || null;
};

/**
 * GET - Fetch me performance KPI list
 */
export async function GET(request: NextRequest) {
  try {
    const token = getToken(request) || '';

    // if (!token) {
    //   return NextResponse.json(
    //     errorResponse('Authentication required', 401),
    //     { status: 401 }
    //   );
    // }

    const { searchParams } = new URL(request.url);
    const params = new URLSearchParams();

    searchParams.forEach((value, key) => {
      const normalizedValue = value?.trim();
      if (normalizedValue) {
        params.set(key, normalizedValue);
      }
    });

    const endpoint = params.toString()
      ? `${BACKEND_API_ENDPOINTS.MEPERFORMANCE.KPIS_LIST}?${params.toString()}`
      : BACKEND_API_ENDPOINTS.MEPERFORMANCE.KPIS_LIST;

    const backendResponse = await httpClient.get<BackendKpiResponse | Record<string, unknown>>(
      endpoint,
      { token }
    );

    const payload = (backendResponse as BackendKpiResponse)?.data ?? backendResponse;

    if (payload === null || typeof payload === 'undefined') {
      throw new ApiError('Invalid response from upstream me performance API', 502);
    }

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(payload),
        (backendResponse as BackendKpiResponse)?.message || 'Me performance KPI list fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch me performance KPI data', 500),
      { status: 500 }
    );
  }
}
