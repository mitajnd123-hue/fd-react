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
    EDIT_PRIMARY_DETAILS: `${API_BASE}/api/users/edit-primary-details`,
    EXPERIENCE_LIST: `${API_BASE}/api/users/experience-list`,
    EXPERIENCE_CREATE: `${API_BASE}/api/users/experience-create`,
    EXPERIENCE_UPDATE: `${API_BASE}/api/users/experience-update`,
    EXPERIENCE_DELETE: `${API_BASE}/api/users/experience-delete`,
  },

  DASHBOARD: {
    HOME: `${API_BASE}/api/dashboard`,
  },

  EWF: {
    DASHBOARD: `${API_BASE}/api/ewf/dashboard`,
    MY_INDEX: `${API_BASE}/api/ewf/my/ewf-dashboard`,
    MY_LOAN: `${API_BASE}/api/ewf/my/loan`,
    MY_LOAN_DETAIL: `${API_BASE}/api/ewf/my/loan/detail`,
    MY_OPT_IN_REQUEST: `${API_BASE}/api/ewf/my/opt-in-request`,
  },

  PREFERENCES: {
    INDEX: `${API_BASE}/api/preferences`,
  },

  NAVIGATION: {
    CONTEXT: `${API_BASE}/api/navigation/context`,
  },

  ORGEMPLOYEE: {
    GET_EMPLOYEE: `${API_BASE}/api/employee`,
    CREATE_EMPLOYEE_DATA: `${API_BASE}/api/employee?action=createData`,
    GET_EMPLOYEE_DETAIL: `${API_BASE}/api/employee?action=detail`,
    UPDATE_EMPLOYEE: `${API_BASE}/api/employee?action=update`,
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
    INDEX: `${API_BASE}/api/attendance/me/attendance-summary`,
    CUSTOM_PUNCH_IN_OUT: `${API_BASE}/api/attendance/me/custom-punch-in-out`,
    LOG_DETAILS: `${API_BASE}/api/attendance/me/log-details`,
  },

  ATTENDANCE_ORG: {
    EMPLOYEES: `${API_BASE}/api/attendance/org/employees`,
    EMPLOYEE_DETAIL: `${API_BASE}/api/attendance/org/employees/detail`,
    // Backward-compatible aliases
    FETCH_ORG_EMPLOYEE_LIST: `${API_BASE}/api/attendance/org/employees`,
  },

  LEAVE: {
    LEAVE_DASHBOARD:    `${API_BASE}/api/leave/leave-dashboard`,
    PARTIAL_DAY:        `${API_BASE}/api/leave/partial-day`,
    PARTIAL_DAY_UPDATE: `${API_BASE}/api/leave/update-partial-day`,
    HISTORY:            `${API_BASE}/api/leave/history`,
    CONVERSIONS:        `${API_BASE}/api/leave/conversions`,
    COMP_OFFS:          `${API_BASE}/api/leave/comp-offs`,
    REQUEST:            `${API_BASE}/api/leave/request`,
    CONVERSION_OPTIONS: `${API_BASE}/api/leave/conversion-options`,
    CONVERT_PARTIAL:    `${API_BASE}/api/leave/convert-partial`,
    COMP_OFF_REQUEST:   `${API_BASE}/api/leave/comp-off-request`,
    POLICIES:           `${API_BASE}/api/leave/policies`,
    BALANCE_HISTORY:    `${API_BASE}/api/leave/balance-history`,
    LEAVE_POLICY:       `${API_BASE}/api/leave/leave-policy`,
    CANCEL_LEAVE:       `${API_BASE}/api/leave/cancel`,
    UPDATE_LEAVE:       `${API_BASE}/api/leave/update`,
    WFH_REQUESTS:       `${API_BASE}/api/leave/wfh-requests`,
    WFH_REQUEST:        `${API_BASE}/api/leave/wfh-request`,
    CANCEL_COMP_OFF:    `${API_BASE}/api/leave/cancel-comp-off`,
    CANCEL_CONVERSION:  `${API_BASE}/api/leave/cancel-conversion`,
    UPDATE_COMP_OFF:    `${API_BASE}/api/leave/update-comp-off`,
    REQUEST_DETAIL:     `${API_BASE}/api/leave/request-detail`,
  },
  TEAM_SUMMARY: {
    GET_MENUS: `${API_BASE}/api/team-summary/get-menus`,
    SUMMARY: `${API_BASE}/api/team-summary`,
  },
} as const;


