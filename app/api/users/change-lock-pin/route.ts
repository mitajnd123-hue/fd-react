import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

export interface ChangeLockPinRequestBody {
  currentPin: string;
  newPin: string;
  confirmPin: string;
  payload?: string;
}

export interface ChangeLockPinBackendResponse {
  success: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    // Parse request body
    const body: ChangeLockPinRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    // Validate input (skip when encrypted payload is sent)
    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(
          errorResponse('Missing encrypted payload', 400),
          { status: 400 }
        );
      }
    } else {
      if (!body.newPin || !body.confirmPin) {
        return NextResponse.json(
          errorResponse('All PIN fields are required', 400),
          { status: 400 }
        );
      }
      if (body.newPin !== body.confirmPin) {
        return NextResponse.json(
          errorResponse('New PIN and confirm PIN must match', 400),
          { status: 400 }
        );
      }
    }

    const data = await httpClient.post<ChangeLockPinBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.CHANGE_LOCK_PIN,
      encryptionEnabled
        ? { payload: body.payload }
        : {
            currentPin: body.currentPin, 
            newPin: body.newPin,
            confirmPin: body.confirmPin,
          },
      { token }
    );
    
    return NextResponse.json(
      successResponse(data.data, data.message || 'Lock PIN changed successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to change lock PIN');
  }
}
