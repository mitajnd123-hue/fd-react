import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface BackendDashboardResponse {
  data: unknown;
  message?: string;
}

/**
 * GET - Fetch me performance dashboard data
 */
export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const backendResponse = await httpClient.get<BackendDashboardResponse | Record<string, unknown>>(
      BACKEND_API_ENDPOINTS.MEPERFORMANCE.DASHBOARD,
      { token: token || '' }
    );

    const payload = (backendResponse as BackendDashboardResponse)?.data ?? backendResponse;

    if (payload === null || typeof payload === 'undefined') {
      return handleApiError(new Error('Invalid response from upstream me performance dashboard API'), 'Upstream error');
    }

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(payload),
        (backendResponse as BackendDashboardResponse)?.message || 'Me performance dashboard fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch me performance dashboard data');
  }
}
