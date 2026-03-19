import { NextRequest, NextResponse } from 'next/server';
import { ewfGet, ewfPost, withEwfAuth } from '../../_shared/backendClient';
import { errorResponse } from '@/utils/apiResponseHelpers';

/**
 * GET - Fetch EWF loan data for current user
 */
export async function GET(request: NextRequest) {
    const tab = request.nextUrl.searchParams.get('tab') || 'outstanding';

    return withEwfAuth(
        request,
        async (token) => ewfGet(`/v1/ewf/my/loan?tab=${encodeURIComponent(tab)}`, token),
        'Failed to fetch loan data',
        200
    );
}

/**
 * POST - Create a new loan request
 */
export async function POST(request: NextRequest) {
    const body = await request.json();
    if (!body.loan_amount || !body.total_emi_terms) {
        return NextResponse.json(
            errorResponse('Missing required fields', 400, {
                loan: ['Missing required fields: loan_amount, total_emi_terms'],
            }),
            { status: 200 }
        );
    }

    return withEwfAuth(
        request,
        async (token) => ewfPost('/v1/ewf/my/loan-request', token, body),
        'Failed to create loan request',
        201,
        { normalizeErrorStatusTo200: true }
    );
}
