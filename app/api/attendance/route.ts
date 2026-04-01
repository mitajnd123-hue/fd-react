import { NextResponse, NextRequest } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

/**
 * Fetch attendance summary for the logged-in employee.
 * @param request 
 * @returns 
 */
export async function POST(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '') || '';
        // if (!token) {
        //     return NextResponse.json(
        //         errorResponse('Authentication required', 401),
        //         { status: 401 }
        //     );
        // }
        const body = await request.json();
        const month = body?.month ? String(body.month) : undefined;
        const endpoint = BACKEND_API_ENDPOINTS.ATTENDANCE.ATTENDANCE; // Using the main attendance endpoint for summary, backend will handle month filtering
        const backendResponse = await httpClient.post<any>(
            endpoint,
            month ? { month } : {}, // Send month in request body for POST request
            { token }
        );
        return NextResponse.json(
            successResponse(backendResponse.data, 'Attendance summary fetched successfully'),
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
            errorResponse('Failed to fetch attendance summary', 500),
            { status: 500 }
        );
    }
}