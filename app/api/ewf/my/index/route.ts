import { NextRequest } from 'next/server';
import { ewfGet, withEwfAuth } from '../../_shared/backendClient';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

/**
 * GET - Fetch EWF dashboard data for current user
 */
export async function GET(request: NextRequest) {
    return withEwfAuth(
        request,
        async (token) => ewfGet(BACKEND_API_ENDPOINTS.EWF.MY_INDEX, token),
        'Failed to fetch EWF data',
        200
    );
}
