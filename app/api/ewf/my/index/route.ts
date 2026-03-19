import { NextRequest } from 'next/server';
import { ewfGet, withEwfAuth } from '../../_shared/backendClient';

/**
 * GET - Fetch EWF dashboard data for current user
 */
export async function GET(request: NextRequest) {
    return withEwfAuth(
        request,
        async (token) => ewfGet('/v1/ewf/my/index', token),
        'Failed to fetch EWF data',
        200
    );
}
