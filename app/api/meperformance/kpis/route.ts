import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendKpiResponse {
  data: unknown;
  message?: string;
}

/**
 * POST - Fetch me performance KPI list
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    const body = await request.json();

    const backendResponse = await httpClient.post<BackendKpiResponse | Record<string, unknown>>(
      BACKEND_API_ENDPOINTS.MEPERFORMANCE.KPIS_LIST,
      body,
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
