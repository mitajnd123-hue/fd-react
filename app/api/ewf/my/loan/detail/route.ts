import { type NextRequest, NextResponse } from 'next/server';
import { ewfGet, withEwfAuth } from '../../../_shared/backendClient';
import { errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

type DetailRequestBody = {
    payload?: string;
    lid?: number;
};

/**
 * Resolve loan ID from body — supports both encrypted and plain modes.
 */
function resolveLoanId(raw: DetailRequestBody): number | null {
    if (isEncryptionEnabled()) {
        if (!raw?.payload) return null;
        const decrypted = decryptIfEnabled(raw.payload);
        if (!decrypted || typeof decrypted === 'string') return null;
        const id = Number((decrypted as Record<string, unknown>).lid);
        return Number.isFinite(id) && id > 0 ? id : null;
    }

    const id = Number(raw?.lid);
    return Number.isFinite(id) && id > 0 ? id : null;
}

/**
 * POST /api/ewf/my/loan/detail
 */
export async function POST(request: NextRequest) {
    const rawBody = (await request.json()) as DetailRequestBody;
    const loanId = resolveLoanId(rawBody);

    if (!loanId) {
        return NextResponse.json(
            errorResponse(
                isEncryptionEnabled() ? 'Invalid or missing encrypted payload' : 'Invalid loan ID',
                400,
            ),
            { status: 400 },
        );
    }

    return withEwfAuth(
        request,
        async (token) =>
            ewfGet(`${BACKEND_API_ENDPOINTS.EWF.MY_LOAN_DETAIL}?id=${loanId}`, token),
        'Failed to fetch loan detail',
        200,
    );
}
