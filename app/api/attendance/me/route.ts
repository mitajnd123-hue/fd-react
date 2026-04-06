import { NextResponse, NextRequest } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';
import { isEncryptionEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';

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
        return handleApiError(error, 'Failed to fetch attendance summary');
    }
}