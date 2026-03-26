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

    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json(errorResponse('Leave ID is required', 400), { status: 400 });
    }

    const endpoint = `${BACKEND_API_ENDPOINTS.LEAVE.VIEW_DETAIL}?id=${id}`;
    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Leave details fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 },
      );
    }

    return NextResponse.json(errorResponse('Failed to fetch leave details', 500), { status: 500 });
  }
}
