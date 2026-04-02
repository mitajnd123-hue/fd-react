import { NextResponse, NextRequest } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json().catch(() => ({}));
        const date = typeof body?.date === 'string' ? body.date : null;
        if (!date) {
            return NextResponse.json(errorResponse('Date is required', 400), { status: 400 });
        }

        const backendResponse = await httpClient.post<any>(BACKEND_API_ENDPOINTS.ATTENDANCE.LOG_DETAILS, { date }, { token: token || '' });
        return NextResponse.json(successResponse(backendResponse.data), { status: 200 });
    } catch (error) {
        return handleApiError(error, 'Failed to fetch log details');
    }
}
