import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface PreferencesBackendResponse {
    data: unknown;
    message?: string;
}

/**
 * GET - Fetch user preferences
 */
export async function GET(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const backendResponse = await httpClient.get<PreferencesBackendResponse>(BACKEND_API_ENDPOINTS.PREFERENCES.INDEX, { token: token || '' });

        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Preferences fetched successfully'),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, 'Failed to fetch preferences');
    }
}

/**
 * POST - Update single preference
 */
export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json();

        const backendResponse = await httpClient.post<PreferencesBackendResponse>(BACKEND_API_ENDPOINTS.PREFERENCES.INDEX, body, { token: token || '' });

        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Preference updated successfully'),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, 'Failed to update preference');
    }
}
