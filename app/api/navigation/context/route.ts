import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface NavigationBackendResponse {
  data: unknown;
  message?: string;
}

/**
 * GET - Fetch navigation context (roles, permissions, visibility, active states)
 */
export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const path = request.nextUrl.searchParams.get('path') || '';
    const returnUrl = request.nextUrl.searchParams.get('returnUrl') || '';

    const query = new URLSearchParams();
    if (path) query.append('path', path);
    if (returnUrl) query.append('returnUrl', returnUrl);

    const endpoint = query.toString()
      ? `${BACKEND_API_ENDPOINTS.NAVIGATION.INDEX}?${query.toString()}`
      : BACKEND_API_ENDPOINTS.NAVIGATION.INDEX;

    const backendResponse = await httpClient.get<NavigationBackendResponse>(endpoint, { token: token || '' });

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(backendResponse.data),
        backendResponse.message || 'Navigation context fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch navigation context');
  }
}