import { type NextRequest, NextResponse } from 'next/server';
import { ewfGet, withEwfAuth } from '../../../_shared/backendClient';
import { errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

/**
 * GET /api/ewf/my/loan/{id}
 * Proxy to backend: GET /v1/ewf/my/loan-detail?id={id}
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    const loanId = parseInt(id, 10);

    if (!loanId || isNaN(loanId) || loanId <= 0) {
        return NextResponse.json(errorResponse('Invalid loan ID', 400), { status: 400 });
    }

    return withEwfAuth(
        request,
        async (token) =>
            ewfGet(`${BACKEND_API_ENDPOINTS.EWF.MY_LOAN_DETAIL}?id=${loanId}`, token),
        'Failed to fetch loan detail',
        200,
    );
}