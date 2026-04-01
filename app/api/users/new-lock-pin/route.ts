import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse, parseValidationErrors } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface NewLockPinRequestBody {
  newPin: string;
  confirmPin: string;
  payload?: string;
}

export interface NewLockPinBackendResponse {
  success: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: NewLockPinRequestBody = await request.json();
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

    // Call backend API to set a new lock PIN
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';
    
    // if (!token) {
    //     return NextResponse.json(
    //         errorResponse('Authentication required', 200),
    //         { status: 200 }
    //     );
    // }

    const data = await httpClient.post<NewLockPinBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.NEW_LOCK_PIN,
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
        successResponse(data.data, data.message || 'New lock PIN set successfully'),
        { status: 200 }
      );
    }

    // Defensive: Handle backend edge cases where success text is returned in message/error
    if (
      (typeof data.message === 'string' && data.message.toLowerCase().includes('lock pin set successfully')) ||
      (typeof data.error === 'string' && data.error.toLowerCase().includes('lock pin set successfully'))
    ) {
      return NextResponse.json(
        successResponse(data.data, data.message || data.error || 'New lock PIN set successfully'),
        { status: 200 }
      );
    }

    // Always return status 200 for errors, with success: false in body
    return NextResponse.json(
      errorResponse(data.error || data.message || 'Failed to set new lock PIN', 200, data.errors),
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
    console.error('Set new lock PIN error:', error);
    // Always return status 200 for unexpected errors
    return NextResponse.json(
      errorResponse('An unexpected error occurred', 200),
      { status: 200 }
    );
  }
}
