import dynamic from 'next/dynamic';
import React from 'react';

// Theme: Nifty
const NiftyDashboard = dynamic(() => import('@/themes/nifty/components/view/dashboard/Dashboard'));
// const NiftyDashboard2 = dynamic(() => import('@/themes/nifty/components/view/dashboard-2/Dashboard-2'));
const NiftyLogin = dynamic(() => import('@/themes/nifty/components/view/login/Login'));
const NiftyForgotPassword = dynamic(() => import('@/themes/nifty/components/view/login/ForgotPassword'));
const NiftyResetPassword = dynamic(() => import('@/themes/nifty/components/view/login/ResetPassword'));
const NiftyAgTables = dynamic(() => import('@/themes/nifty/components/view/agtables/AgTables'));
const NiftyTanStackTables = dynamic(() => import('@/themes/nifty/components/view/tanstacktables/TanStackTables'));
const NiftyGeneralForm = dynamic(() => import('@/themes/nifty/components/view/forms/GeneralForm'));
const NiftyPreference = dynamic(() => import('@/themes/nifty/components/view/settings/Preference'));
const NiftyErrorPage = dynamic(() => import('@/themes/nifty/components/view/error-page/error'));
const NiftyProfile = dynamic(() => import('@/themes/nifty/components/view/my-profile/Profile'));
const NiftyEmployeeAgTables = dynamic(() => import('@/themes/nifty/components/view/org/employee-ag/EmployeeAgTables'));
const NiftyEmployeeTanStackTables = dynamic(() => import('@/themes/nifty/components/view/org/employee-tanstack/EmployeeTanStackTables'));
const NiftyEmployeeListTables = dynamic(() => import('@/themes/nifty/components/view/org/employee-list/EmployeeListTables'));
const NiftyEmployeeEdit = dynamic(() => import('@/themes/nifty/components/view/org/employee-edit/EmployeeEdit'));
const NiftyEmployeeCreate = dynamic(() => import('@/themes/nifty/components/view/org/employee-create/EmployeeCreate'));
const NiftyChartsDashboard = dynamic(() => import('@/themes/nifty/components/view/charts-dashboard/ChartsDashboard'));
const NiftyChangePassword = dynamic(() => import('@/themes/nifty/components/view/my-profile/ChangePassword'));
const NiftyEwfDashboard = dynamic(() => import('@/themes/nifty/components/view/ewf/EwfDashboard'));
const NiftyEwfEmployeeAgTable = dynamic(() => import('@/themes/nifty/components/view/ewf/employee/EwfEmployeeAgTable'));


const NiftyMeAttendance = dynamic(() => import('@/themes/nifty/components/view/attendance/me/Attendance'));
const NiftyOrgAttendance = dynamic(() => import('@/themes/nifty/components/view/attendance/org/Attendance'));

// const NiftyAttendance = dynamic(() => import('@/themes/nifty/components/view/attendance/Attendance'));


const NiftyAttendanceCustomPunchInOut = dynamic(() => import('@/themes/nifty/components/view/attendance/common/AttendanceCustomPunchInOut'));
const NiftyLockScreen = dynamic(() => import('@/themes/nifty/components/view/lock-screen/LockScreen'));
const NiftyChangeLockPin = dynamic(() => import('@/themes/nifty/components/view/my-profile/ChangeLockPin'));
const NiftyForgotLockPin = dynamic(() => import('@/themes/nifty/components/view/login/ForgotLockPin'));
const NiftyPerformanceKpis = dynamic(() => import('@/themes/nifty/components/view/me/performance/kpis/PerformanceKpis'));
const NiftyPerformanceReviews = dynamic(() => import('@/themes/nifty/components/view/me/performance/reviews/PerformanceReviews'));
const NiftyPerformanceReviewView = dynamic(() => import('@/themes/nifty/components/view/me/performance/reviews/PerformanceReviewView'));
const NiftyEncryptDecryptTool = dynamic(() => import('@/themes/nifty/components/view/EncryptDecryptTool'));
const NiftyPerformanceDashboard = dynamic(() => import('@/themes/nifty/components/view/me/performance/dashboard/PerformanceDashboard'));

const NiftyActYearTeamList = dynamic(() => import("@/themes/nifty/components/view/auction/act-year-team/ActYearTeamList"));
const NiftyActYearTeamEdit = dynamic(() => import("@/themes/nifty/components/view/auction/act-year-team/ActYearTeamEdit"));
const NiftyActYearTeamPlayers = dynamic(() => import("@/themes/nifty/components/view/auction/act-year-team/ActYearTeamPlayers"));
const NiftyAuctionCategoryTable = dynamic(() => import("@/themes/nifty/components/view/auction/category/AuctionCategoryTable"));
const NiftyAuctionCategoryView = dynamic(() => import("@/themes/nifty/components/view/auction/category/ViewAuctionCategory"));
const NiftyAuctionCategoryUpdate = dynamic(() => import("@/themes/nifty/components/view/auction/category/UpdateAuctionCategory"));
const NiftyAuctionCategoryCreate = dynamic(() => import("@/themes/nifty/components/view/auction/category/CreateAuctionCategory"));
const NiftyAuctionPlayersList = dynamic(() => import("@/themes/nifty/components/view/auction/players/AuctionPlayersList"));
const NiftyAddAuctionPlayers = dynamic(() => import("@/themes/nifty/components/view/auction/players/AddAuctionPlayers"));
const NiftyAuctionConfigurationList = dynamic(() => import("@/themes/nifty/components/view/auction/configuration/AuctionConfigurationList"));
const NiftyAuctionConfigurationEdit = dynamic(() => import("@/themes/nifty/components/view/auction/configuration/AuctionConfigurationEdit"));
const NiftyLeaveDashboard = dynamic(() => import('@/themes/nifty/components/view/leave/LeaveDashboard'));
const NiftyEwfMyIndex = dynamic(() => import('@/themes/nifty/components/view/me/ewf/dashboard'));
const NiftyEwfMyLoan = dynamic(() => import('@/themes/nifty/components/view/me/ewf/loan'));
const NiftyTeamSummary = dynamic(() => import("@/themes/nifty/components/view/summary/team/TeamSummary"));
const NiftyDocument = dynamic(() => import('@/themes/nifty/components/view/document/Document'));
const NiftySystemCheck = dynamic(() => import('@/themes/nifty/components/view/system-check/SystemCheck'));

export const componentMap: Record<string, React.ComponentType<Record<string, unknown>>> = {
    Dashboard: NiftyDashboard,
    // Dashboard2: NiftyDashboard2,
    Login: NiftyLogin,
    ForgotPassword: NiftyForgotPassword,
    ResetPassword: NiftyResetPassword,
    ForgotLockPin: NiftyForgotLockPin,
    AgTables: NiftyAgTables,
    EmployeeAgTables: NiftyEmployeeAgTables,
    EmployeeTanStackTables: NiftyEmployeeTanStackTables,
    EmployeeListTables: NiftyEmployeeListTables,
    EmployeeEdit: NiftyEmployeeEdit,
    EmployeeCreate: NiftyEmployeeCreate,
    TanStackTables: NiftyTanStackTables,
    GeneralForm: NiftyGeneralForm,
    Error403: NiftyErrorPage,
    Error404: NiftyErrorPage,
    Error500: NiftyErrorPage,
    Preference: NiftyPreference,
    ChartsDashboard: NiftyChartsDashboard,
    Profile: NiftyProfile,
    ChangePassword: NiftyChangePassword,
    EwfDashboard: NiftyEwfDashboard,
    EwfEmployeeAgTable: NiftyEwfEmployeeAgTable,
    // Attendance: NiftyAttendance,
    MeAttendance: NiftyMeAttendance,
    OrgAttendance: NiftyOrgAttendance,
    AttendanceCustomPunchInOut: NiftyAttendanceCustomPunchInOut,
    LockScreen: NiftyLockScreen,
    ChangeLockPin: NiftyChangeLockPin,
    PerformanceKpis: NiftyPerformanceKpis,
    PerformanceReviews: NiftyPerformanceReviews,
    PerformanceReviewView: NiftyPerformanceReviewView,
    LeaveDashboard: NiftyLeaveDashboard,
    EwfMyIndex: NiftyEwfMyIndex,
    EwfMyLoan: NiftyEwfMyLoan,
    PerformanceDashboard: NiftyPerformanceDashboard,
    ActYearTeamList: NiftyActYearTeamList,
    ActYearTeamEdit: NiftyActYearTeamEdit,
    ActYearTeamPlayers: NiftyActYearTeamPlayers,
    AuctionCategoryTable: NiftyAuctionCategoryTable,
    AuctionCategoryView: NiftyAuctionCategoryView,
    AuctionCategoryUpdate: NiftyAuctionCategoryUpdate,
    AuctionCategoryCreate: NiftyAuctionCategoryCreate,
    AuctionPlayersList: NiftyAuctionPlayersList,
    AddAuctionPlayers: NiftyAddAuctionPlayers,
    AuctionConfigurationList: NiftyAuctionConfigurationList,
    AuctionConfigurationEdit: NiftyAuctionConfigurationEdit,
    TeamSummary: NiftyTeamSummary,
    EncryptDecryptTool: NiftyEncryptDecryptTool,
    Document: NiftyDocument,
    SystemCheck: NiftySystemCheck,
};
