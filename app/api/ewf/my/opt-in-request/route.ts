import { NextRequest } from 'next/server';
import { ewfPost, withEwfAuth } from '../../_shared/backendClient';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

/**
 * POST - Request EWF OPT-IN for current user
 */
export async function POST(request: NextRequest) {
    return withEwfAuth(
        request,
        async (token) => ewfPost(BACKEND_API_ENDPOINTS.EWF.MY_OPT_IN_REQUEST, token, {}),
        'Failed to submit opt-in request',
        201
    );
}
