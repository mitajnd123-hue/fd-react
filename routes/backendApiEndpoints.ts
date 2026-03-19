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
  },
  ACTIVITY: {
    ACT_YEAR_TEAM: `/v1/activity/act-year-team`,
    TEAM_PLAYERS: `/v1/activity/team-players`,
    ACT_YEAR_TEAM_UPDATE: `/v1/activity/act-year-team-update`,
    ACT_YEAR_TEAM_DELETE: `/v1/activity/act-year-team-delete`,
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
