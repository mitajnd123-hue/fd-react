/**
 * Centralized API Endpoints
 * Only change values here — never change keys.
 */



export const BACKEND_API_ENDPOINTS = {
  AUTH: {
    LOGIN: `/v1/auth/login`,
    LOGOUT: `/v1/auth/logout`,
    REFRESH: `/v1/auth/refresh`,
    FORGOT_PASSWORD: `/v1/user/forgot-password`,
    VERIFY_RESET_TOKEN: `/v1/user/verify-reset-token`,
    RESET_PASSWORD: `/v1/user/reset-password`,
    CHANGE_PASSWORD: `/v1/user/change-password`,
    CHANGE_LOCK_PIN: `/v1/user/change-lock-pin`,
    NEW_LOCK_PIN: `/v1/user/new-lock-pin`,
    FORGOT_LOCK_PIN: `/v1/user/forgot-lock-pin`,
  },

  USER: {
    UPDATE_PHOTO: `/v1/user/update-photo`,
    USER_PROFILE: `/v1/user/me`,
    VERIFY_LOCK_PIN: `/v1/user/verify-lock-pin`,
    EDIT_PRIMARY_DETAILS: `/v1/user/edit-primary-details`,
    EXPERIENCE_LIST: `/v1/user/experience-list`,
    EXPERIENCE_CREATE: `/v1/user/experience-create`,
    EXPERIENCE_UPDATE: `/v1/user/experience-update`,
    EXPERIENCE_DELETE: `/v1/user/experience-delete`,
  },

  DASHBOARD: {
    HOME: `/v1/dashboard`,
  },

  EWF: {
    DASHBOARD: `/v1/ewf-dashboard`,
    MY_INDEX: `/v1/ewf/my/index`,
    MY_LOAN: `/v1/ewf/my/loan`,
    MY_LOAN_REQUEST: `/v1/ewf/my/loan-request`,
    MY_LOAN_DETAIL: `/v1/ewf/my/loan-detail`,
    MY_OPT_IN_REQUEST: `/v1/ewf/my/opt-in-request`,
  },

  LEAVE: {
    BALANCE_HISTORY:    `/v1/leave/balance-history`,
    LEAVE_DASHBOARD:    `/v1/leave/leave-dashboard`,
    COMP_OFF_REQUEST:   `/v1/leave/comp-off-request`,
    COMP_OFFS:          `/v1/leave/comp-offs`,
    CONVERSION_OPTIONS: `/v1/leave/conversion-options`,
    CONVERSIONS:        `/v1/leave/conversions`,
    CONVERT_PARTIAL:    `/v1/leave/convert-partial`,
    HISTORY:            `/v1/leave/history`,
    LEAVE_POLICY:       `/v1/leave/leave-policy`,
    PARTIAL_DAY:        `/v1/leave/partial-day`,
    POLICIES:           `/v1/leave/policies`,
    REQUEST:            `/v1/leave/request`,
    CANCEL_LEAVE:       `/v1/leave/cancel`,
    UPDATE_LEAVE:       `/v1/leave/update`,
    UPDATE_PARTIAL_DAY: `/v1/leave/update-partial-day`,
    WFH_REQUESTS:       `/v1/leave/wfh-requests`,
    WFH_REQUEST:        `/v1/leave/wfh-request`,
    CANCEL_COMP_OFF:    `/v1/leave/cancel-comp-off`,
    CANCEL_CONVERSION:  `/v1/leave/cancel-conversion`,
    UPDATE_COMP_OFF:    `/v1/leave/update-comp-off`,
    REQUEST_DETAIL:     `/v1/leave/request-detail`,
  },

  PREFERENCES: {
    INDEX: `/v1/preferences`,
  },

  NAVIGATION: {
    INDEX: `/v1/navigation`,
  },

  ORGEMPLOYEE: {
    GET_EMPLOYEE: `/v1/employee`,
    CREATE_EMPLOYEE_DATA: `/v1/employee/create-data`,
  },

  ATTENDANCE: {
    ATTENDANCE: `/v1/attendance/me/attendance-summary`,
    LOG_DETAILS: `/v1/attendance/me/log-details`,
    CUSTOM_PUNCH_IN_OUT: `/v1/attendance/me/custom-punch-in-out`,
  },

  ATTENDANCE_ORG: {
    EMPLOYEES: `/v1/attendance/org/employees`,
    EMPLOYEE_DETAIL: `/v1/attendance/org/employee/detail`,
  },

  MEPERFORMANCE: {
    DASHBOARD: `/v1/me-performance/me-dashboard`,
    KPIS_LIST: `/v1/me-performance/me-kpis-list`,
    REVIEWS_LIST: `/v1/me-performance/me-reviews-list`,
    REVIEWS_LIST_VIEW: `/v1/me-performance/me-reviews-list/view`,
  },
  ACTIVITY: {
    ACT_YEAR_TEAM: `/v1/activity/act-year-team`,
    TEAM_PLAYERS: `/v1/activity/team-players`,
    ACT_YEAR_TEAM_UPDATE: `/v1/activity/act-year-team-update`,
    ACT_YEAR_TEAM_DELETE: `/v1/activity/act-year-team-delete`,
  },

  TEAM_SUMMARY: {
    GET_MENUS: '/v1/team-summary/get-menus',
    SUMMARY: '/v1/team-summary',
  },
  AUCTION: {
    GET_CATEGORY: `/v1/auction/get-category`,
    LIST_CATEGORIES: `/v1/auction/list-categories`,
    CREATE_CATEGORY: `/v1/auction/create-category`,
    UPDATE_CATEGORY: `/v1/auction/update-category`,
    GET_AUCTION: `/v1/auction/get-auction`,
    LIST_AUCTIONS: `/v1/auction/list-auctions`,
    UPDATE_AUCTION: `/v1/auction/update-auction`,
    LIST_PLAYERS: `/v1/auction/list-players`,
    CREATE_PLAYERS: `/v1/auction/create-players`,
  },

} as const;
