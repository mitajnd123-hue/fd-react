import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export interface ForgotLockPinRequestBody {
  newPin: string;
  confirmPin: string;
  payload?: string;
}

export interface ForgotLockPinBackendResponse {
  success: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: ForgotLockPinRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    // Validate input (skip when encrypted payload is sent)
    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(
          errorResponse('Missing encrypted payload', 200),
          { status: 200 }
        );
      }
    } else {
      if (!body.newPin || !body.confirmPin) {
        return NextResponse.json(
          errorResponse('New PIN and confirm PIN are required', 200),
          { status: 200 }
        );
      }
      if (body.newPin !== body.confirmPin) {
        return NextResponse.json(
          errorResponse('New PIN and confirm PIN must match', 200),
          { status: 200 }
        );
      }
    }

    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const data = await httpClient.post<ForgotLockPinBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.FORGOT_LOCK_PIN,
      encryptionEnabled
        ? { payload: body.payload }
        : {
            newPin: body.newPin,
            confirmPin: body.confirmPin,
          },
      { token }
    );
    
    // Always return status 200, handle success/error in response body
    if (data.success === 'true' || data.success === true) {
      return NextResponse.json(
        successResponse(data.data, data.message || 'Lock PIN reset successfully'),
        { status: 200 }
      );
    }

    return NextResponse.json(
      errorResponse(data.error || data.message || 'Failed to reset lock PIN', 200, data.errors),
      { status: 200 }
    );

  } catch (error) {
    return handleApiError(error, 'Failed to reset lock PIN');
  }
}
