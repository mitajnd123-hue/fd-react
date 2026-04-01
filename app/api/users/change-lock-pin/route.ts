import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse, parseValidationErrors } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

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
    // Parse request body
    const body: ChangeLockPinRequestBody = await request.json();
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
          errorResponse('All PIN fields are required', 200),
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

    // Call backend API (adjust endpoint as needed)
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';
    
    // if (!token) {
    //     return NextResponse.json(
    //         errorResponse('Authentication required', 200),
    //         { status: 200 }
    //     );
    // }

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
    
    // Always return status 200, handle success/error in response body
    if (data.success === 'true' || data.success === true) {
      return NextResponse.json(
        successResponse(data.data, data.message || 'Lock PIN changed successfully'),
        { status: 200 }
      );
    }

    // Defensive: If message is 'Lock PIN changed successfully', treat as success (backend edge case)
    if (
      (typeof data.message === 'string' && data.message.toLowerCase().includes('lock pin changed successfully')) ||
      (typeof data.error === 'string' && data.error.toLowerCase().includes('lock pin changed successfully'))
    ) {
      return NextResponse.json(
        successResponse(data.data, data.message || data.error || 'Lock PIN changed successfully'),
        { status: 200 }
      );
    }

    // Always return status 200 for errors, with success: false in body
    return NextResponse.json(
      errorResponse(data.error || data.message || 'Lock PIN change failed', 200, data.errors),
      { status: 200 }
    );

  } catch (error) {
    if (error instanceof ApiError) {
      const errorMessage = parseValidationErrors(error.errors) || error.message;
      
      // Always return status 200 for API errors
      return NextResponse.json(
        errorResponse(errorMessage, 200, error.errors),
        { status: 200 }
      );
    }
    console.error('Change lock PIN error:', error);
    // Always return status 200 for unexpected errors
    return NextResponse.json(
      errorResponse('An unexpected error occurred', 200),
      { status: 200 }
    );
  }
}
