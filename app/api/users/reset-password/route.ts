import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError } from '@/utils/apiRouteUtils';

export interface ResetPasswordRequestBody {
  token: string;
  newPassword: string;
  confirmPassword: string;
  type?: string;
  payload?: string;
}

export interface ResetPasswordBackendResponse {
  status?: string;
  success?: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ResetPasswordRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(errorResponse('Missing encrypted payload', 200), { status: 200 });
      }
    } else if (!body?.token || !body?.newPassword || !body?.confirmPassword) {
      return NextResponse.json(errorResponse('Token, new password and confirm password are required', 200), { status: 200 });
    }

    const data = await httpClient.post<ResetPasswordBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.RESET_PASSWORD,
      encryptionEnabled
        ? { payload: body.payload }
        : {
            token: body.token,
            newPassword: body.newPassword,
            confirmPassword: body.confirmPassword,
            type: body.type || 'forgot-password',
          },
      { showNotification: false }
    );

    if (data.status === 'success' || data.success === true || data.success === 'true') {
      return NextResponse.json(successResponse(data.data ?? {}, data.message || 'Password reset successful'), { status: 200 });
    }

    return NextResponse.json(
      errorResponse(data.error || data.message || 'Reset password failed', 200, data.errors),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Reset password failed');
  }
}
