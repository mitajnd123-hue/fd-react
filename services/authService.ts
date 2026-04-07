/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import {
  ApiResponse,
  successResponse,
  errorResponse,
} from "@/utils/apiResponseHelpers";
import { encryptPayload } from "@/utils/encryption";
import type { User } from "@/types/auth.types";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User | null;
  canViewDropdown?: boolean;
}

export interface VerifyLockPinPayload {
  pin: string;
}

export interface VerifyLockPinResponse {
  message: string;
}

/**
 * Login user
 */
// export async function login(
//   credentials: LoginCredentials
// ): Promise<ApiResponse<LoginResponse>> {
//   try {
//     const response = await fetch('/api/auth/login', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(credentials),
//     });

//     const data = await response.json();

//     // Response is already formatted from the API route
//     return data;
//   } catch (error) {
//     return errorResponse(
//       error instanceof Error ? error.message : 'Network error occurred'
//     );
//   }
// }

export async function login(
  credentials: LoginCredentials,
): Promise<ApiResponse<LoginResponse>> {
  try {
    const isEncryptionEnabled = process.env.API_ENCRYPTION_KEY === "TRUE";
    let requestBody: LoginCredentials | { payload: string };
    if (isEncryptionEnabled) {
      const encryptedPayload = encryptPayload(credentials);
      requestBody = { payload: encryptedPayload };
    } else {
      requestBody = credentials;
    }
    // const encryptedPayload = encryptPayload(credentials);
    // console.log("Encrypted payload:", encryptedPayload);

    const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    // Response is already formatted from the API route
    return data;
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Network error occurred",
    );
  }
}

export async function verifyLockPin(
  payload: VerifyLockPinPayload,
  token: string,
): Promise<ApiResponse<VerifyLockPinResponse>> {
  try {
    const isEncryptionEnabled = process.env.API_ENCRYPTION_KEY === 'TRUE';
    let requestBody: VerifyLockPinPayload | { payload: string };
    if (isEncryptionEnabled) {
      const encryptedPayload = encryptPayload(payload);
      requestBody = { payload: encryptedPayload };
    } else {
      requestBody = payload;
    }

    const response = await fetch(API_ENDPOINTS.AUTH.VERIFY_LOCK_PIN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : 'Network error occurred',
    );
  }
}

/**
 * Logout user (placeholder for future implementation)
 */
export async function logout(): Promise<ApiResponse<void>> {
  try {
    // TODO: Implement logout endpoint
    return successResponse(undefined, "Logged out successfully");
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Logout failed",
    );
  }
}

/**
 * Refresh access token (placeholder for future implementation)
 */
export async function refreshToken(
  refreshToken: string,
): Promise<ApiResponse<{ accessToken: string }>> {
  try {
    // TODO: Implement refresh token endpoint
    throw new Error("Not implemented");
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Token refresh failed",
    );
  }
}
