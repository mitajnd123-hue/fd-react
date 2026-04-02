import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface VerifyLockPinRequestBody {
  pin?: string | number;
  payload?: string;
}

interface VerifyLockPinBackendResponse {
  status?: string;
  message?: string;
  data?: {
    message?: string;
  };
  errors?: Record<string, string[]>;
}

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const body: VerifyLockPinRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(
          errorResponse('Missing encrypted payload', 400),
          { status: 400 },
        );
      }
    } else {
      if (body.pin === undefined || body.pin === null || `${body.pin}`.trim() === '') {
        return NextResponse.json(
          errorResponse('Lock PIN is required', 400),
          { status: 400 },
        );
      }
    }

    const data = await httpClient.post<VerifyLockPinBackendResponse>(
      BACKEND_API_ENDPOINTS.USER.VERIFY_LOCK_PIN,
      encryptionEnabled
        ? { payload: body.payload }
        : { pin: body.pin },
      { token, showNotification: false },
    );

    if (data.status === 'success') {
      return NextResponse.json(
        successResponse(
          { message: data.data?.message || data.message || 'PIN verified successfully' },
          data.message || 'PIN verified successfully',
        ),
        { status: 200 },
      );
    }

    return NextResponse.json(
      errorResponse(
        data.message || 'PIN verification failed',
        200,
        data.errors,
      ),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'PIN verification failed');
  }
}