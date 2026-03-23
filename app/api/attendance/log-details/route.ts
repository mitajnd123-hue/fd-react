import { NextResponse, NextRequest } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { isEncryptionEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';

const getToken = (request: NextRequest) => {
    const authHeader = request.headers.get('authorization');
    return authHeader?.replace('Bearer ', '') || null;
};

export async function POST(request: NextRequest) {
    try {
        const token = getToken(request);
        if (!token) {
            return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
        }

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
        if (error instanceof ApiError) {
            return NextResponse.json(errorResponse(error.message, error.statusCode), { status: error.statusCode || 500 });
        }
        return NextResponse.json(errorResponse('Failed to fetch log details', 500), { status: 500 });
    }
}
