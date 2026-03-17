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
    CHANGE_PASSWORD: `${API_BASE}/api/users/change-password`,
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
  },

  PREFERENCES: {
    INDEX: `${API_BASE}/api/preferences`,
  },

  ORGEMPLOYEE: {
    GET_EMPLOYEE: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/employee`,
  },
  
  ATTENDANCE: {
    INDEX: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance`,
    CUSTOM_PUNCH_IN_OUT: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance/custom-punch-in-out`,
    LOG_DETAILS: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance/log-details`,
  },

  ATTENDANCE_ORG: { 
    FETCH_ORG_EMPLOYEE_LIST: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance-org/attendance-org-employee-list`,
    EMPLOYEE_DETAIL: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/attendance-org/attendance-org-employee-detail`,
  },

} as const;
