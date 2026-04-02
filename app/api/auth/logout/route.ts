import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface LogoutRequestBody {
  access_token: string;
}

export interface LogoutBackendResponse {
  status: string;
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
}

function clearAuthCookies(request: NextRequest, response: NextResponse) {
  const cookieOptions = {
    httpOnly: false,
    path: '/',
    sameSite: 'lax' as const,
    maxAge: 0,
  };

  response.cookies.set('authToken', '', cookieOptions);
  response.cookies.set('access_token', '', cookieOptions);
  response.cookies.set('refresh_token', '', cookieOptions);
  response.cookies.set('userRole', '', cookieOptions);
  response.cookies.set('session_locked', '', cookieOptions);
  response.cookies.set('locked_username', '', cookieOptions);
  response.cookies.set('locked_redirect_path', '', cookieOptions);
  response.cookies.set('lock_session_state', '', cookieOptions);

  const host = request.headers.get('host') || '';
  const parts = host.split(':')[0].split('.');
  if (parts.length >= 2) {
    const baseDomain = `.${parts.slice(-2).join('.')}`;
    const expires = 'Max-Age=0; Path=/; SameSite=Lax';
    response.headers.append(
      'Set-Cookie',
      `authToken=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `access_token=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `refresh_token=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `userRole=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `session_locked=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `locked_username=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `locked_redirect_path=; ${expires}; Domain=${baseDomain}`
    );
    response.headers.append(
      'Set-Cookie',
      `lock_session_state=; ${expires}; Domain=${baseDomain}`
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: LogoutRequestBody = await request.json();

    // Validate input
    if (!body.access_token) {
      return NextResponse.json(
        errorResponse('Access token is required', 400),
        { status: 400 }
      );
    }

    // Call backend API
    const data = await httpClient.post<LogoutBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.LOGOUT,
      {
        access_token: body.access_token,
      }
    );

    // Check if logout was successful
    if (data.status === 'success') {
      const response = NextResponse.json(
        successResponse(
          { message: 'Logout successful' },
          'Logged out successfully'
        )
      );
      clearAuthCookies(request, response);
      return response;
    }

    // Handle errors
    const response = NextResponse.json(
      errorResponse(data.message || 'Logout failed', 401),
      { status: 401 }
    );
    clearAuthCookies(request, response);
    return response;
  } catch (error) {
    // Handle ApiError
    if (error instanceof ApiError) {
      const response = NextResponse.json(
        errorResponse(error.message, error.statusCode),
        { status: error.statusCode || 500 }
      );
      clearAuthCookies(request, response);
      return response;
    }

    // Handle unexpected errors
    const response = NextResponse.json(
      errorResponse('An unexpected error occurred', 500),
      { status: 500 }
    );
    clearAuthCookies(request, response);
    return response;
  }
}
