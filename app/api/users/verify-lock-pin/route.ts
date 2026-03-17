import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse, parseValidationErrors } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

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
    const body: VerifyLockPinRequestBody = await request.json();
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 200),
        { status: 200 },
      );
    }

    const encryptionEnabled = isEncryptionEnabled();

    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(
          errorResponse('Missing encrypted payload', 200),
          { status: 200 },
        );
      }
    } else {
      if (body.pin === undefined || body.pin === null || `${body.pin}`.trim() === '') {
        return NextResponse.json(
          errorResponse('Lock PIN is required', 200),
          { status: 200 },
        );
      }
    }

    const normalizedPin = !encryptionEnabled && typeof body.pin === 'string' && /^\d+$/.test(body.pin)
      ? Number(body.pin)
      : body.pin;

    const data = await httpClient.post<VerifyLockPinBackendResponse>(
      BACKEND_API_ENDPOINTS.USER.VERIFY_LOCK_PIN,
      encryptionEnabled
        ? { payload: body.payload }
        : { pin: normalizedPin },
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
        parseValidationErrors(data.errors) || data.message || 'PIN verification failed',
        200,
        data.errors,
      ),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      const errorMessage = parseValidationErrors(error.errors) || error.message;
      return NextResponse.json(
        errorResponse(errorMessage, 200, error.errors),
        { status: 200 },
      );
    }

    console.error('Verify lock PIN error:', error);
    return NextResponse.json(
      errorResponse('An unexpected error occurred', 200),
      { status: 200 },
    );
  }
}