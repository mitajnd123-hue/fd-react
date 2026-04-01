/**
 * HTTP Client for API requests with proper error handling and notifications
 */

import { notification_alert } from './notifications';
import { clearAuth, isSessionLocked } from './auth';

const API_BASE_URL = process.env.API_URL;

export interface RequestOptions extends RequestInit {
  token?: string;
  showNotification?: boolean; // Enable/disable notification for this request
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isTokenAuthError(status?: number, message?: string): boolean {
  if (status === 401 || status === 403) {
    return true;
  }

  if (!message) {
    return false;
  }

  return /token.*(missing|invalid|expire|expired)/i.test(message);
}

function forceLogoutToLogin(): void {
  clearAuth();
  if (typeof window !== 'undefined') {
    const redirectDelayMs = Number.parseInt(
      process.env.NEXT_PUBLIC_AUTH_ERROR_REDIRECT_DELAY_MS || '1200',
      10
    );
    const safeDelayMs = Number.isFinite(redirectDelayMs) && redirectDelayMs >= 0
      ? redirectDelayMs
      : 1200;

    window.setTimeout(() => {
      // Notify other tabs and let app/providers.tsx perform router-based redirect.
      try {
        localStorage.setItem('logout', Date.now().toString());
      } catch {
        // ignore storage errors
      }
    }, safeDelayMs);
  }
}

export async function fetchWithAuthGuard(
  input: RequestInfo | URL,
  init?: RequestInit,
  options: { showNotification?: boolean } = {}
): Promise<Response> {
  const { showNotification = true } = options;
  const response = await fetch(input, init);

  if (response.ok) {
    return response;
  }

  let message = 'Something went wrong. Please try again later.';
  try {
    const errorData = await response.clone().json();
    message = errorData?.message || message;
  } catch {
    // Ignore JSON parsing failure for non-JSON error responses.
  }

  if (showNotification) {
    notification_alert('danger', message, 'Error');
  }

  if (isTokenAuthError(response.status, message)) {
    forceLogoutToLogin();
  }

  throw new ApiError(message, response.status);
}

/**
 * Main HTTP client with error handling and notifications
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  // Block all API calls when session is locked for security
  if (isSessionLocked()) {
    throw new ApiError('Session is locked. Please unlock to continue.', 403);
  }

  const { token, showNotification = true, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Merge with any existing headers from options
  if (fetchOptions.headers) {
    Object.assign(headers, fetchOptions.headers);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    // Try to parse JSON response
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    // Handle unsuccessful responses
    if (!response.ok) {
      const errorMessage = data?.message || 'Something went wrong. Please try again later.';
      if (showNotification) {
        notification_alert('danger', errorMessage, 'Error');
      }
      // Global logout on token errors (minimal, non-breaking)
      if (isTokenAuthError(response.status, errorMessage)) {
        forceLogoutToLogin();
      }
      throw new ApiError(errorMessage, response.status, data?.errors);
    }

    // Show success notification if response has a message
    if (showNotification && data?.message) {
      notification_alert('success', data.message, 'Success');
    }

    return data;
  } catch (error) {
    // Global logout on token errors thrown as ApiError
    if (
      error instanceof ApiError &&
      isTokenAuthError(error.statusCode, error.message)
    ) {
      forceLogoutToLogin();
    }
    // Re-throw ApiError as is
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError) {
      const networkError = 'Network error. Please check your connection.';
      if (showNotification) {
        notification_alert('danger', networkError, 'Error');
      }
      throw new ApiError(networkError);
    }

    // Handle other errors
    const errorMsg = error instanceof Error ? error.message : 'An unexpected error occurred';
    if (showNotification) {
      notification_alert('danger', errorMsg, 'Error');
    }
    throw new ApiError(errorMsg);
  }
}

/**
 * HTTP Methods with automatic notification handling
 */
export const httpClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};

export { API_BASE_URL };
