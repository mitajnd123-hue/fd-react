import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const backendResponse = await httpClient.get<{ status: string; data: unknown }>('/v1/leave/blocked-dates', {
      token,
    });

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), 'Blocked dates fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(errorResponse(error.message, error.statusCode ?? 500, error.errors), {
        status: error.statusCode || 500,
      });
    }
    return NextResponse.json(errorResponse('Failed to fetch blocked dates', 500), { status: 500 });
  }
}
