import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError } from '@/utils/apiRouteUtils';

export interface ForgotPasswordRequestBody {
  username: string;
  type?: string;
  payload?: string;
}

export interface ForgotPasswordBackendResponse {
  status?: string;
  success?: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const REQUIRED_TYPE = 'forgot-password' as const;
    const body: ForgotPasswordRequestBody = await request.json();
    const encryptionEnabled = isEncryptionEnabled();

    if (body?.type !== REQUIRED_TYPE) {
      return NextResponse.json(
        errorResponse('type must be forgot-password', 200),
        { status: 200 }
      );
    }

    if (encryptionEnabled) {
      if (!body || typeof body !== 'object' || !body.payload) {
        return NextResponse.json(
          errorResponse('Missing encrypted payload', 200),
          { status: 200 }
        );
      }
    } else if (!body?.username) {
      return NextResponse.json(
        errorResponse('Username is required', 200),
        { status: 200 }
      );
    }

    const data = await httpClient.post<ForgotPasswordBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      encryptionEnabled
        ? {
            payload: body.payload,
            type: REQUIRED_TYPE,
          }
        : {
            username: body.username,
            type: REQUIRED_TYPE,
          },
      { showNotification: false }
    );

    if (
      data.status === 'success' ||
      data.success === true ||
      data.success === 'true'
    ) {
      return NextResponse.json(
        successResponse(data.data ?? {}, data.message || 'Request submitted successfully'),
        { status: 200 }
      );
    }

    return NextResponse.json(
      errorResponse(data.error || data.message || 'Forgot password failed', 200, data.errors),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Forgot password search failed');
  }
}
