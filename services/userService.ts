/**
 * User Service - Handles user-related API calls
 */

import { User } from '@/types/auth.types';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { getAccessToken } from '@/utils/auth';

// User profile type
export interface UserProfile extends User {
  timeline?: {
    date: string;
    title: string;
    description: string;
    type: "promotion" | "appraisal" | "confirmation" | "joining" | "anniversary";
  }[];
}

/**
 * Get current user profile (me)
 */
export async function getCurrentUser(): Promise<UserProfile> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // If token exists, add it to headers
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const response = await fetch(API_ENDPOINTS.USER.PROFILE, {
    method: 'GET',
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch user profile');
  }

  return data;
}

/**
 * Get user profile (alias for getCurrentUser)
 */
export async function getUserProfile(): Promise<UserProfile> {
  return getCurrentUser();
}
