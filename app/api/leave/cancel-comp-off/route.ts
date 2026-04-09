import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const body = await request.json();

    const backendResponse = await httpClient.post<{ status: string; data: unknown }>(
      BACKEND_API_ENDPOINTS.LEAVE.CANCEL_COMP_OFF,
      body,
      { token: token || '' },
    );

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data ?? {}), 'Comp-off request cancelled successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to cancel comp-off request');
  }
}
