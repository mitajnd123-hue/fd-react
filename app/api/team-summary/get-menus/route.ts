import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface TeamSummaryMenusBackendResponse {
    data: unknown;
    message?: string;
}

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '') || null;

        if (!token) {
            return NextResponse.json(
                errorResponse('Authentication required', 401),
                { status: 401 }
            );
        }

        const backendResponse = await httpClient.get<TeamSummaryMenusBackendResponse>(BACKEND_API_ENDPOINTS.TEAM_SUMMARY.GET_MENUS, { token });
        
        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Team summary menus fetched successfully'),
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
            errorResponse('Failed to fetch team summary menus', 500),
            { status: 500 }
        );
    }
}