import { NextResponse, NextRequest } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { isEncryptionEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json().catch(() => ({}));
        const encryptionEnabled = isEncryptionEnabled();
        let backendPayload: Record<string, unknown>;
        if (encryptionEnabled) {
            if (!body?.payload) {
                return NextResponse.json(errorResponse('Missing encrypted payload', 400), { status: 400 });
            }
            backendPayload = { payload: body.payload };
        } else {
            const date = typeof body?.date === 'string' ? body.date : null;
            if (!date) {
                return NextResponse.json(errorResponse('Date is required', 400), { status: 400 });
            }
            backendPayload = { date };
        }

        const backendResponse = await httpClient.post<any>(BACKEND_API_ENDPOINTS.ATTENDANCE.LOG_DETAILS, backendPayload, { token });
        return NextResponse.json(successResponse(encryptIfEnabled(backendResponse.data)), { status: 200 });
    } catch (error) {
        return handleApiError(error, 'Failed to fetch log details');
    }
}
