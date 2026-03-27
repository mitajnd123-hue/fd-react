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
    NEW_LOCK_PIN: `${API_BASE}/api/users/new-lock-pin`,
    FORGOT_LOCK_PIN: `${API_BASE}/api/users/forgot-lock-pin`,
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

  NAVIGATION: {
    CONTEXT: `${API_BASE}/api/navigation/context`,
  },

  ORGEMPLOYEE: {
    GET_EMPLOYEE: `${API_BASE}/api/employee`,
  },

  MEPERFORMANCE: {
    GET_DASHBOARD: `${API_BASE}/api/meperformance/dashboard`,
    GET_KPIS: `${API_BASE}/api/meperformance/kpis`,
  },

  MEPERFORMANCEREVIEWS: {
    GET_REVIEWS: `${API_BASE}/api/meperformance/reviews`,
    POST_REVIEW_VIEW: `${API_BASE}/api/meperformance/reviews/view`,
  },
  AUCTION: {
    ACT_YEAR_TEAM: `${API_BASE}/api/auction/act-year-team`,
    TEAM_PLAYERS: `${API_BASE}/api/auction/team-players`,
    // Single endpoint for all auction category actions (list, get, create, update)
    CATEGORY: `${API_BASE}/api/auction/category`,
    PLAYERS: `${API_BASE}/api/auction/players`,
    CONFIGURATION: `${API_BASE}/api/auction/configuration`,
  },
  
  ATTENDANCE: {
    INDEX: `${API_BASE}/api/attendance`,
    CUSTOM_PUNCH_IN_OUT: `${API_BASE}/api/attendance/custom-punch-in-out`,
    LOG_DETAILS: `${API_BASE}/api/attendance/log-details`,
  },

  ATTENDANCE_ORG: { 
    FETCH_ORG_EMPLOYEE_LIST: `${API_BASE}/api/attendance-org/attendance-org-employee-list`,
    EMPLOYEE_DETAIL: `${API_BASE}/api/attendance-org/attendance-org-employee-detail`,
  },

  LEAVE: {
    LEAVE_DASHBOARD:    `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/leave-dashboard`,
    PARTIAL_DAY:        `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/partial-day`,
    HISTORY:            `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/history`,
    CONVERSIONS:        `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/conversions`,
    COMP_OFFS:          `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/comp-offs`,
    REQUEST:            `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/request`,
    CONVERSION_OPTIONS: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/conversion-options`,
    CONVERT_PARTIAL:    `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/convert-partial`,
    COMP_OFF_REQUEST:   `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/comp-off-request`,
    POLICIES:           `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/policies`,
    BALANCE_HISTORY:    `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/balance-history`,
    LEAVE_POLICY:       `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/leave-policy`,
    CANCEL_LEAVE:       `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/cancel`,
    UPDATE_LEAVE:       `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/update`,
    WFH_REQUESTS:       `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/wfh-requests`,
    WFH_REQUEST:        `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/wfh-request`,
    CANCEL_COMP_OFF:    `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/cancel-comp-off`,
    CANCEL_CONVERSION:  `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/cancel-conversion`,
    UPDATE_COMP_OFF:    `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/update-comp-off`,
    REQUEST_DETAIL:     `${process.env.NEXT_PUBLIC_BASE_PATH}/api/leave/request-detail`,
  },
} as const;


