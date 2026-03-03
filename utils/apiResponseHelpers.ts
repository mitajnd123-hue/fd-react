/**
 * API Response Helpers for Next.js Route Handlers
 * Simple utility functions for formatting API responses
 */

export interface ApiResponseSuccess<T = unknown> {
  success: true;
  message?: string;
  data: T;
  statusCode?: number;
}

export interface ApiResponseError {
  success: false;
  message: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}

export type ApiResponse<T = unknown> = ApiResponseSuccess<T> | ApiResponseError;

/**
 * Create a success response
 */
export function successResponse<T = unknown>(
  data: T,
  message: string = 'Request successful',
  statusCode: number = 200
): ApiResponseSuccess<T> {
  return {
    success: true,
    message,
    data,
    statusCode,
  };
}

/**
 * Create an error response
 */
export function errorResponse(
  message: string,
  statusCode: number = 500,
  errors?: Record<string, string[]>
): ApiResponseError {
  return {
    success: false,
    message,
    statusCode,
    errors,
  };
}

/**
 * Parse validation errors from backend response
 */
export function parseValidationErrors(errors?: Record<string, string[]>): string | null {
  if (!errors || Object.keys(errors).length === 0) return null;
  
  // Get the first error message from the first field
  const firstField = Object.keys(errors)[0];
  const firstError = errors[firstField]?.[0];
  
  return firstError || null;
}
