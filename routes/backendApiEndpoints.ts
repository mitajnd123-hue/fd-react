/**
 * Centralized API Endpoints
 * Only change values here — never change keys.
 */



export const BACKEND_API_ENDPOINTS = {
  AUTH: {
    LOGIN: `/v1/auth/login`,
    LOGOUT: `/v1/auth/logout`,
    REFRESH: `/v1/auth/refresh`,
    CHANGE_PASSWORD: `/v1/user/change-password`,
  },

  USER: {
    UPDATE_PHOTO: `/v1/user/update-photo`,
    USER_PROFILE: `/v1/user/me`,
  },

  DASHBOARD: {
    HOME: `/v1/dashboard`,
  },

  EWF: {
    DASHBOARD: `/v1/ewf-dashboard`,
  },

  PREFERENCES: {
    INDEX: `/v1/preferences`,
  },

  NAVIGATION: {
    INDEX: `/v1/navigation`,
  },

  ORGEMPLOYEE:{
    GET_EMPLOYEE: `/v1/employee`,
  },

  MEPERFORMANCE: {
    REVIEWS_LIST: `/v1/me-performance/me-reviews-list`,
    REVIEWS_LIST_VIEW: `/v1/me-performance/me-reviews-list/view`,
  }

} as const;
