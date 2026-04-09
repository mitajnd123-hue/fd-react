import { NextRequest, NextResponse } from 'next/server';
import { ewfGet, ewfPost, withEwfAuth } from '../../_shared/backendClient';
import { errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

type LoanRequestBody = Record<string, unknown> & {
    payload?: string;
};

function buildBackendBody(raw: LoanRequestBody): Record<string, unknown> | null {
    if (!isEncryptionEnabled()) {
        return raw;
    }

    if (!raw?.payload) return null;

    const decrypted = decryptIfEnabled(raw.payload);
    if (!decrypted || typeof decrypted === 'string') return null;

    const fields = decrypted as Record<string, unknown>;
    if (!fields.loan_amount || !fields.total_emi_terms) return null;

    return { payload: raw.payload };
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
    const backendBody = buildBackendBody(rawBody);

    if (!backendBody) {
        return NextResponse.json(
            errorResponse(
                isEncryptionEnabled() ? 'Invalid or missing encrypted payload' : 'Missing required fields',
                400
            ),
            { status: 400 }
        );
    }

    if (!isEncryptionEnabled() && (!rawBody.loan_amount || !rawBody.total_emi_terms)) {
        return NextResponse.json(
            errorResponse('Missing required fields', 400, {
                loan: ['Missing required fields: loan_amount, total_emi_terms'],
            }),
            { status: 200 }
        );
    }

    return withEwfAuth(
        request,
        async (token) => ewfPost(BACKEND_API_ENDPOINTS.EWF.MY_LOAN_REQUEST, token, backendBody),
        'Failed to create loan request',
        201,
        { normalizeErrorStatusTo200: true }
    );
}
