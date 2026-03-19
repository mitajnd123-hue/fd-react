/**
 * Centralized API Endpoints
 * Only change values here — never change keys.
 */

const API_BASE = process.env.NEXT_PUBLIC_BASE_PATH;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE}/api/auth/login`,
    LOGOUT: `${API_BASE}/api/auth/logout`,
    REFRESH: `${API_BASE}/api/auth/refresh`,
    FORGOT_PASSWORD: `${API_BASE}/api/users/forgot-password`,
    VERIFY_RESET_TOKEN: `${API_BASE}/api/users/verify-reset-token`,
    RESET_PASSWORD: `${API_BASE}/api/users/reset-password`,
    CHANGE_PASSWORD: `${API_BASE}/api/users/change-password`,
    VERIFY_LOCK_PIN: `${API_BASE}/api/users/verify-lock-pin`,
    CHANGE_LOCK_PIN: `${API_BASE}/api/users/change-lock-pin`,
    SWITCH_LOGIN: `${API_BASE}/api/users/profile`,
  },

  USER: {
    UPDATE_PHOTO: `${API_BASE}/api/users/profile`,
    PROFILE: `${API_BASE}/api/users/profile`,
  },

  DASHBOARD: {
    HOME: `${API_BASE}/api/dashboard`,
  },

  EWF: {
    DASHBOARD: `${API_BASE}/api/ewf/dashboard`,
    MY_INDEX: `${API_BASE}/api/ewf/my/index`,
    MY_LOAN: `${API_BASE}/api/ewf/my/loan`,
    MY_OPT_IN_REQUEST: `${API_BASE}/api/ewf/my/opt-in-request`,
  },

  PREFERENCES: {
    INDEX: `${API_BASE}/api/preferences`,
  },

  NAVIGATION: {
    CONTEXT: `${API_BASE}/api/navigation/context`,
  },

  ORGEMPLOYEE:{
    GET_EMPLOYEE: `${API_BASE}/api/employee`,
  },

  MEPERFORMANCE: {
    GET_KPIS: `${API_BASE}/api/meperformance/kpis`,
  },

  MEPERFORMANCEREVIEWS: {
    GET_REVIEWS: `${API_BASE}/api/meperformance/reviews`,
    GET_REVIEW_VIEW: `${API_BASE}/api/meperformance/reviews/view`,
  }
} as const;
