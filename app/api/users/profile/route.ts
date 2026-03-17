/**
 * User Profile API Route - Fetches current user details
 */

import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import type { UserProfile } from '@/services/userService';
import { API_BASE_URL } from '@/utils/httpClient';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendApiResponse {
  status: string;
  data: UserProfile;
  message?: string;
}

/**
 * GET - Fetch current user profile (me)
 */
export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;
    
    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    // Call backend /me API with token
    const backendResponse = await httpClient.get<BackendApiResponse>(BACKEND_API_ENDPOINTS.USER.USER_PROFILE, { token });
    
    // Backend response structure: { status, data: { actual_user_data } }
    // httpClient will return the JSON response directly
    const userData = backendResponse.data;
    
    return NextResponse.json(
      successResponse(encryptIfEnabled(userData), 'User details fetched successfully')
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch user details', 500),
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const photo = formData.get('photo');

    if (!(photo instanceof File)) {
      return NextResponse.json(
        errorResponse('Photo file is required', 400),
        { status: 400 }
      );
    }

    const backendFormData = new FormData();
    backendFormData.append('photo', photo);

    const backendResponse = await fetch(`${API_BASE_URL}${BACKEND_API_ENDPOINTS.USER.UPDATE_PHOTO}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: backendFormData,
    });

    const backendData = await backendResponse.json().catch(() => null);

    if (!backendResponse.ok) {
      return NextResponse.json(
        errorResponse(
          backendData?.message || 'Failed to update profile photo',
          backendResponse.status,
          backendData?.errors
        ),
        { status: backendResponse.status }
      );
    }

    return NextResponse.json(
      successResponse(
        backendData?.data ?? null,
        backendData?.message || 'Profile photo updated.'
      ),
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      errorResponse('Failed to update profile photo', 500),
      { status: 500 }
    );
  }
}