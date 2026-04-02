import { NextResponse, NextRequest } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

/**
 * Fetch attendance summary for the logged-in employee.
 * @param request 
 * @returns 
 */
export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json();
        const month = body?.month ? String(body.month) : undefined;
        const endpoint = BACKEND_API_ENDPOINTS.ATTENDANCE.ATTENDANCE;
        
        const backendResponse = await httpClient.post<any>(
            endpoint,
            month ? { month } : {},
            { token }
        );

        return NextResponse.json(
            successResponse(backendResponse.data, 'Attendance summary fetched successfully'),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, 'Failed to fetch attendance summary');
    }
}