import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse, parseValidationErrors } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface ChangePasswordRequestBody {
  currentPassword: string;
  newPassword: string;
  retypePassword: string;
  payload?: string;
}

export interface ChangePasswordBackendResponse {
  success: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: ChangePasswordRequestBody = await request.json();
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
      if (!body.currentPassword || !body.newPassword || !body.retypePassword) {
        return NextResponse.json(
          errorResponse('All password fields are required', 200),
          { status: 200 }
        );
      }
      if (body.newPassword !== body.retypePassword) {
        return NextResponse.json(
          errorResponse('New password and retype password must match', 200),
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

    const data = await httpClient.post<ChangePasswordBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      encryptionEnabled
        ? { payload: body.payload }
        : {
            currentPassword: body.currentPassword,
            newPassword: body.newPassword,
            retypePassword: body.retypePassword,
          },
      { token }
    );
    
    // Always return status 200, handle success/error in response body
    if (data.success === 'true' || data.success === true) {
      return NextResponse.json(
        successResponse(data.data, data.message || 'Password changed successfully'),
        { status: 200 }
      );
    }

    // Defensive: If message is 'Password changed successfully', treat as success (backend edge case)
    if (
      (typeof data.message === 'string' && data.message.toLowerCase().includes('password changed successfully')) ||
      (typeof data.error === 'string' && data.error.toLowerCase().includes('password changed successfully'))
    ) {
      return NextResponse.json(
        successResponse(data.data, data.message || data.error || 'Password changed successfully'),
        { status: 200 }
      );
    }

    // Always return status 200 for errors, with success: false in body
    return NextResponse.json(
      errorResponse(data.error || data.message || 'Change password failed', 200, data.errors),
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
    console.error('Change password error:', error);
    // Always return status 200 for unexpected errors
    return NextResponse.json(
      errorResponse('An unexpected error occurred', 200),
      { status: 200 }
    );
  }
}
