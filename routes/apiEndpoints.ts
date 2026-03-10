/**
 * Centralized API Endpoints
 * Only change values here — never change keys.
 */

import { LEGACY_CONFIG } from "@/legacy-bridge";

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/auth/login`,
    LOGOUT: `${LEGACY_CONFIG.basePath}/api/auth/logout`,
    REFRESH: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/auth/refresh`,
    CHANGE_PASSWORD: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/users/change-password`,
  },

  USER: {
    UPDATE_PHOTO: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/users/profile`,

  },

  DASHBOARD: {
    HOME: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/dashboard`,
  },

  EWF: {
    DASHBOARD: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/ewf/dashboard`,
  },

  PREFERENCES: {
    INDEX: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/preferences`,
  },

  ORGEMPLOYEE: {
    GET_EMPLOYEE: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/employee`,
  },
  
  ATTENDANCE: {
    INDEX: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance`,
    CUSTOM_PUNCH_IN_OUT: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance/custom-punch-in-out`,
    LOG_DETAILS: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance/log-details`,
  },
} as const;
