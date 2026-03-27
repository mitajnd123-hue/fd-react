/**
 * HTTP Client for API requests with proper error handling and notifications
 */

import { notification_alert } from './notifications';
import { isSessionLocked } from './auth';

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
      throw new ApiError(errorMessage, response.status, data?.errors);
    }

    // Show success notification if response has a message
    if (showNotification && data?.message) {
      notification_alert('success', data.message, 'Success');
    }

    return data;
  } catch (error) {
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
