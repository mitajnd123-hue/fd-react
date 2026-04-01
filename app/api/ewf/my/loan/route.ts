import { NextRequest, NextResponse } from 'next/server';
import { ewfGet, ewfPost, withEwfAuth } from '../../_shared/backendClient';
import { errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

type LoanRequestBody = Record<string, unknown> & {
    payload?: string;
};

function parseBody(raw: LoanRequestBody): Record<string, unknown> | null {
    if (!isEncryptionEnabled()) return raw;
    if (!raw?.payload) return null;
    const decrypted = decryptIfEnabled(raw.payload);
    if (!decrypted || typeof decrypted === 'string') return null;
    return decrypted as Record<string, unknown>;
}

/**
 * GET - Fetch EWF loan data for current user
 */
export async function GET(request: NextRequest) {
    const tab = request.nextUrl.searchParams.get('tab') || 'outstanding';

    return withEwfAuth(
        request,
        async (token) => ewfGet(`${BACKEND_API_ENDPOINTS.EWF.MY_LOAN}?tab=${encodeURIComponent(tab)}`, token),
        'Failed to fetch loan data',
        200
    );
}

/**
 * POST - Create a new loan request
 */
export async function POST(request: NextRequest) {
    const rawBody = (await request.json()) as LoanRequestBody;
    const body = parseBody(rawBody);

    if (!body) {
        return NextResponse.json(
            errorResponse('Invalid encrypted payload', 400),
            { status: 400 }
        );
    }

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
        async (token) => ewfPost(BACKEND_API_ENDPOINTS.EWF.MY_LOAN_REQUEST, token, body),
        'Failed to create loan request',
        201,
        { normalizeErrorStatusTo200: true }
    );
}
