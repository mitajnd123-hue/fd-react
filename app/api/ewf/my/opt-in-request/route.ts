import { NextRequest } from 'next/server';
import { ewfPost, withEwfAuth } from '../../_shared/backendClient';

/**
 * POST - Request EWF OPT-IN for current user
 */
export async function POST(request: NextRequest) {
    return withEwfAuth(
        request,
        async (token) => ewfPost('/v1/ewf/my/opt-in-request', token, {}),
        'Failed to submit opt-in request',
        201
    );
}
