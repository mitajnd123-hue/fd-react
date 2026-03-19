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
const NiftyChartsDashboard = dynamic(() => import('@/themes/nifty/components/view/charts-dashboard/ChartsDashboard'));
const NiftyChangePassword = dynamic(() => import('@/themes/nifty/components/view/my-profile/ChangePassword'));
const NiftyEwfDashboard = dynamic(() => import('@/themes/nifty/components/view/ewf/EwfDashboard'));
const NiftyEwfEmployeeAgTable = dynamic(() => import('@/themes/nifty/components/view/ewf/employee/EwfEmployeeAgTable'));
const NiftyLockScreen = dynamic(() => import('@/themes/nifty/components/view/lock-screen/LockScreen'));
const NiftyChangeLockPin = dynamic(() => import('@/themes/nifty/components/view/my-profile/ChangeLockPin'));
const NiftyPerformanceKpis = dynamic(() => import('@/themes/nifty/components/view/me/performance/kpis/PerformanceKpis'));
const NiftyPerformanceReviews = dynamic(() => import('@/themes/nifty/components/view/me/performance/reviews/PerformanceReviews'));
const NiftyPerformanceReviewView = dynamic(() => import('@/themes/nifty/components/view/me/performance/reviews/PerformanceReviewView'));

const NiftyLeaveDashboard = dynamic(() => import('@/themes/nifty/components/view/leave/LeaveDashboard'));
const NiftyLeavePolicyPage = dynamic(() => import('@/themes/nifty/components/view/leave/LeavePolicyPage'));
const NiftyLeaveDetailsPage = dynamic(() => import('@/themes/nifty/components/view/leave/LeaveDetailsPage'));

export const componentMap: Record<string, React.ComponentType<Record<string, unknown>>> = {
    Dashboard: NiftyDashboard,
    // Dashboard2: NiftyDashboard2,
    Login: NiftyLogin,
    ForgotPassword: NiftyForgotPassword,
    ResetPassword: NiftyResetPassword,
    AgTables: NiftyAgTables,
    EmployeeAgTables: NiftyEmployeeAgTables,
    EmployeeTanStackTables: NiftyEmployeeTanStackTables,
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
    LockScreen: NiftyLockScreen,
    ChangeLockPin: NiftyChangeLockPin,
    PerformanceKpis: NiftyPerformanceKpis,
    PerformanceReviews: NiftyPerformanceReviews,
    PerformanceReviewView: NiftyPerformanceReviewView,
    LeaveDashboard: NiftyLeaveDashboard,
    LeavePolicyPage: NiftyLeavePolicyPage,
    LeaveDetailsPage: NiftyLeaveDetailsPage,
};
