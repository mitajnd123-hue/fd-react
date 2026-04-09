import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const type = request.nextUrl.searchParams.get('type');
    const id   = request.nextUrl.searchParams.get('id');

    if (!type || !['leave', 'comp_off', 'conversion'].includes(type)) {
      return NextResponse.json(errorResponse('Invalid type. Must be leave, comp_off, or conversion.', 400), { status: 400 });
    }
    if (!id || isNaN(Number(id)) || Number(id) <= 0) {
      return NextResponse.json(errorResponse('A valid numeric ID is required', 400), { status: 400 });
    }

    const endpoint = `${BACKEND_API_ENDPOINTS.LEAVE.REQUEST_DETAIL}?type=${type}&id=${id}`;
    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token: token || '' });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Request details fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch request details');
  }
}
