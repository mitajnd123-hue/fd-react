import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function PUT(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const body = await request.json();

    const backendResponse = await httpClient.put<{ status: string; data: unknown; message?: string }>(
      BACKEND_API_ENDPOINTS.LEAVE.UPDATE_PARTIAL_DAY,
      body,
      { token: token || '' },
    );

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data ?? {}), backendResponse.message ?? 'Partial leave updated successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to update partial leave');
  }
}
