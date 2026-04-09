import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { handleApiError } from '@/utils/apiRouteUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

export interface EditPrimaryDetailsRequestBody {
  emp_firstname?: string;
  emp_middle_name?: string;
  emp_lastname?: string;
  emp_birthday?: string;
  emp_gender?: string;
  emp_marital_status?: string;
  coun_code?: string;
  personalEmail?: string;
  phone?: string;
  emergencyContact?: string;
  emergencyContactName?: string;
  streetAddress1?: string;
  streetAddress2?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  currentAddress?: string;
  payload?: string;
}

export interface EditPrimaryDetailsBackendResponse {
  success: boolean | 'true' | 'false';
  message?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: EditPrimaryDetailsRequestBody = await request.json();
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
      // At least one field should be provided
      if (
        !body.emp_firstname &&
        !body.emp_middle_name &&
        !body.emp_lastname &&
        !body.emp_birthday &&
        !body.emp_gender &&
        !body.emp_marital_status &&
        !body.coun_code &&
        !body.personalEmail &&
        !body.phone &&
        !body.emergencyContact &&
        !body.emergencyContactName &&
        !body.streetAddress1 &&
        !body.streetAddress2 &&
        !body.city &&
        !body.postalCode &&
        !body.country &&
        !body.currentAddress
      ) {
        return NextResponse.json(
          errorResponse('At least one field is required to update', 200),
          { status: 200 }
        );
      }
    }

    // Call backend API
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';

    // Build payload based on encryption
    let payload: any;
    if (encryptionEnabled) {
      payload = { payload: body.payload };
    } else {
      const { payload: _, ...rest } = body;
      payload = rest;
    }

    const data = await httpClient.post<EditPrimaryDetailsBackendResponse>(
      // `/v1/user/edit-primary-details`, // Adjust this endpoint as per your backend
      BACKEND_API_ENDPOINTS.USER.EDIT_PRIMARY_DETAILS,
      payload,
      { token: token || '', showNotification: false }
    );

    // Always return status 200, handle success/error in response body
    if (data.success === 'true' || data.success === true) {
      return NextResponse.json(
        successResponse(encryptIfEnabled(data.data), data.message || 'Primary details updated successfully'),
        { status: 200 }
      );
    }

    // Defensive: If message indicates success, treat as success (backend edge case)
    if (
      (typeof data.message === 'string' && data.message.toLowerCase().includes('success')) ||
      (typeof data.error === 'string' && data.error.toLowerCase().includes('success'))
    ) {
      return NextResponse.json(
        successResponse(encryptIfEnabled(data.data), data.message || data.error || 'Primary details updated successfully'),
        { status: 200 }
      );
    }

    // Always return status 200 for errors, with success: false in body
    return NextResponse.json(
      errorResponse(data.error || data.message || 'Update failed', 200, data.errors),
      { status: 200 }
    );

  } catch (error) {
    return handleApiError(error, 'Failed to update primary details');
  }
}
