import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse, parseValidationErrors } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface VerifyResetTokenRequestBody {
  token: string;
  type?: string;
  payload?: string;
}

export interface VerifyResetTokenBackendResponse {
  status?: string;
  success?: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: VerifyResetTokenRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(errorResponse('Missing encrypted payload', 200), { status: 200 });
      }
    } else if (!body?.token) {
      return NextResponse.json(errorResponse('Token is required', 200), { status: 200 });
    }

    const data = await httpClient.post<VerifyResetTokenBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.VERIFY_RESET_TOKEN,
      encryptionEnabled
        ? { payload: body.payload }
        : { token: body.token, type: body.type || 'forgot-password' },
      { showNotification: false }
    );

    if (data.status === 'success' || data.success === true || data.success === 'true') {
      return NextResponse.json(successResponse(data.data ?? {}, data.message || 'Reset link verified'), { status: 200 });
    }

    return NextResponse.json(
      errorResponse(data.error || data.message || 'Invalid reset token', 200, data.errors),
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      const errorMessage = parseValidationErrors(error.errors) || error.message;
      return NextResponse.json(errorResponse(errorMessage, 200, error.errors), { status: 200 });
    }

    return NextResponse.json(errorResponse('An unexpected error occurred', 200), { status: 200 });
  }
}
