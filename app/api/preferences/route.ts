import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface PreferencesBackendResponse {
    data: unknown;
    message?: string;
}

/**
 * GET - Fetch user preferences
 */
export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '') || '';

        // if (!token) {
        //     return NextResponse.json(
        //         errorResponse('Authentication required', 401),
        //         { status: 401 }
        //     );
        // }

        const backendResponse = await httpClient.get<PreferencesBackendResponse>(BACKEND_API_ENDPOINTS.PREFERENCES.INDEX, { token });

        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Preferences fetched successfully'),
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
            errorResponse('Failed to fetch preferences', 500),
            { status: 500 }
        );
    }
}

/**
 * POST - Update single preference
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

        // if (!body || typeof body !== 'object' || !('key' in body) || !('value' in body)) {
        //     return NextResponse.json(
        //         errorResponse('Key and value are required', 400),
        //         { status: 400 }
        //     );
        // }
        // const encryptedBody = encryptIfEnabled(body);
        const backendResponse = await httpClient.post<PreferencesBackendResponse>('/v1/preferences', body, { token });
        // const backendResponse = await httpClient.post<any>(
        //     '/v1/preferences',
        //     encryptedBody, // send encrypted data
        //     { token }
        // );
        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Preference updated successfully'),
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
            errorResponse('Failed to update preference', 500),
            { status: 500 }
        );
    }
}
