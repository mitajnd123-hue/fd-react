import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') || null;
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const type = request.nextUrl.searchParams.get('type');
    const id   = request.nextUrl.searchParams.get('id');

    if (!type || !['leave', 'comp_off', 'conversion'].includes(type)) {
      return NextResponse.json(errorResponse('Invalid type. Must be leave, comp_off, or conversion.', 400), { status: 400 });
    }
    if (!id) {
      return NextResponse.json(errorResponse('ID is required', 400), { status: 400 });
    }

    const endpoint = `${BACKEND_API_ENDPOINTS.LEAVE.REQUEST_DETAIL}?type=${type}&id=${id}`;
    const backendResponse = await httpClient.get<{ status: string; data: unknown }>(endpoint, { token });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Request details fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 },
      );
    }
    return NextResponse.json(errorResponse('Failed to fetch request details', 500), { status: 500 });
  }
}
