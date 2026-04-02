import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const params = request.nextUrl.searchParams.toString();
    const endpoint = params
      ? `${BACKEND_API_ENDPOINTS.LEAVE.BALANCE_HISTORY}?${params}`
      : BACKEND_API_ENDPOINTS.LEAVE.BALANCE_HISTORY;

    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token: token || '' });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Leave balance history fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch leave balance history');
  }
}
