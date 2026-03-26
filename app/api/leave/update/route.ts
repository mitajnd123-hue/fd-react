import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const body = await request.json();

    const backendResponse = await httpClient.put<{ status: string; data: unknown }>(
      BACKEND_API_ENDPOINTS.LEAVE.UPDATE_LEAVE,
      body,
      { token },
    );

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data ?? {}), 'Leave request updated successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode ?? 500, error.errors),
        { status: error.statusCode || 500 },
      );
    }
    return NextResponse.json(errorResponse('Failed to update leave request', 500), { status: 500 });
  }
}
