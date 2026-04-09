import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { handleApiError } from '@/utils/apiRouteUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface ExperienceUpdateRequestBody {
    eexp_seqno?: number;
    eexp_employer?: string;
    eexp_jobtit?: string;
    eexp_from_date?: string;
    eexp_to_date?: string;
    eexp_comments?: string;
    payload?: string;
}

export interface ExperienceBackendResponse {
    success: boolean | 'true' | 'false';
    message?: string;
    data?: unknown;
    errors?: Record<string, string[]>;
    error?: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: ExperienceUpdateRequestBody = await request.json();
        const encryptionEnabled = isEncryptionEnabled();

        if (encryptionEnabled) {
            if (!body || typeof body !== 'object' || !body.payload) {
                return NextResponse.json(
                    errorResponse('Missing encrypted payload', 200),
                    { status: 200 }
                );
            }
        }

        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '') || '';

        let payload: any;
        if (encryptionEnabled) {
            payload = { payload: body.payload };
        } else {
            const { payload: _, ...rest } = body;
            payload = rest;
        }

        const data = await httpClient.post<ExperienceBackendResponse>(
            BACKEND_API_ENDPOINTS.USER.EXPERIENCE_UPDATE,
            payload,
            { token: token || '', showNotification: false }
        );

        if (data.success === 'true' || data.success === true) {
            return NextResponse.json(
                successResponse(encryptIfEnabled(data.data), data.message || 'Experience updated successfully'),
                { status: 200 }
            );
        }

        if (
            (typeof data.message === 'string' && data.message.toLowerCase().includes('success')) ||
            (typeof data.error === 'string' && data.error.toLowerCase().includes('success'))
        ) {
            return NextResponse.json(
                successResponse(encryptIfEnabled(data.data), data.message || data.error || 'Experience updated successfully'),
                { status: 200 }
            );
        }

        return NextResponse.json(
            errorResponse(data.error || data.message || 'Failed to update experience', 200, data.errors),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, 'Failed to update experience');
    }
}

