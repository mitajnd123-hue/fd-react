import { NextResponse, NextRequest } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { isEncryptionEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';

/**
 * Fetch attendance summary for the logged-in employee.
 * @param request 
 * @returns 
 */
export async function POST(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '') || null;
        if (!token) {
            return NextResponse.json(
                errorResponse('Authentication required', 401),
                { status: 401 }
            );
        }
        const body = await request.json();
        const encryptionEnabled = isEncryptionEnabled();
        const endpoint = BACKEND_API_ENDPOINTS.ATTENDANCE.ATTENDANCE;
        let backendPayload: Record<string, unknown>;
        if (encryptionEnabled) {
            // Forward encrypted payload as-is to backend
            backendPayload = { payload: body?.payload ?? '' };
        } else {
            const month = body?.month ? String(body.month) : undefined;
            backendPayload = month ? { month } : {};
        }
        const backendResponse = await httpClient.post<any>(
            endpoint,
            backendPayload,
            { token }
        );
        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), 'Attendance summary fetched successfully'),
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