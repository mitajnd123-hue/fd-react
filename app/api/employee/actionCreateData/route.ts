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
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    const backendPath = BACKEND_API_ENDPOINTS.ORGEMPLOYEE.CREATE_EMPLOYEE_DATA;
    const backendResponse = await httpClient.get<any>(backendPath, { token, showNotification: false });

    const data =
      backendResponse && typeof backendResponse === 'object' && 'data' in backendResponse
        ? backendResponse.data
        : backendResponse;

    const message =
      backendResponse && typeof backendResponse === 'object' && 'message' in backendResponse
        ? String(backendResponse.message || '')
        : 'Employee create data fetched successfully';

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(data),
        message || 'Employee create data fetched successfully'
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
      errorResponse('Failed to fetch employee create data', 500),
      { status: 500 }
    );
  }
}
