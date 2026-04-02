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

    const year = request.nextUrl.searchParams.get('year');
    const endpoint = year
      ? `${BACKEND_API_ENDPOINTS.LEAVE.POLICIES}?year=${year}`
      : BACKEND_API_ENDPOINTS.LEAVE.POLICIES;

    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token: token || '' });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Leave policies fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch leave policies');
  }
}
