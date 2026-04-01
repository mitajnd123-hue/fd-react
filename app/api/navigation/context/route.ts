import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface NavigationBackendResponse {
  data: unknown;
  message?: string;
}

/**
 * GET - Fetch navigation context (roles, permissions, visibility, active states)
 */
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';

    // if (!token) {
    //   return NextResponse.json(
    //     errorResponse('Authentication required', 401),
    //     { status: 401 }
    //   );
    // }

    const path = request.nextUrl.searchParams.get('path') || '';
    const returnUrl = request.nextUrl.searchParams.get('returnUrl') || '';

    const query = new URLSearchParams();
    if (path) query.append('path', path);
    if (returnUrl) query.append('returnUrl', returnUrl);

    const endpoint = query.toString()
      ? `${BACKEND_API_ENDPOINTS.NAVIGATION.INDEX}?${query.toString()}`
      : BACKEND_API_ENDPOINTS.NAVIGATION.INDEX;

    const backendResponse = await httpClient.get<NavigationBackendResponse>(endpoint, { token });

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(backendResponse.data),
        backendResponse.message || 'Navigation context fetched successfully'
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
      errorResponse('Failed to fetch navigation context', 500),
      { status: 500 }
    );
  }
}