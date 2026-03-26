import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const params = request.nextUrl.searchParams.toString();
    const endpoint = params
      ? `${BACKEND_API_ENDPOINTS.LEAVE.BALANCE_HISTORY}?${params}`
      : BACKEND_API_ENDPOINTS.LEAVE.BALANCE_HISTORY;

    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Leave balance history fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(errorResponse(error.message, error.statusCode ?? 500, error.errors), {
        status: error.statusCode || 500,
      });
    }
    return NextResponse.json(errorResponse('Failed to fetch leave balance history', 500), { status: 500 });
  }
}
