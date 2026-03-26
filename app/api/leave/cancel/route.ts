import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const body = await request.json();

    const backendResponse = await httpClient.post<{ status: string; data: unknown }>(
      BACKEND_API_ENDPOINTS.LEAVE.CANCEL_LEAVE,
      body,
      { token },
    );

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data ?? {}), 'Leave request cancelled successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode ?? 500, error.errors),
        { status: error.statusCode || 500 },
      );
    }
    return NextResponse.json(errorResponse('Failed to cancel leave request', 500), { status: 500 });
  }
}
