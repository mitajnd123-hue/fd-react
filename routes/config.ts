import { RouteConfig } from './types';

export const routes: RouteConfig[] = [
    {
        path: '/',
        name: 'Dashboard',
        componentKey: 'Dashboard',
        layout: 'main',
        metadata: {
            title: 'Dashboard | Nifty Admin Template',
            description: 'Overview of your application statistics and performance.',
        },
    },
    {
        path: '/login',
        name: 'Login',
        componentKey: 'Login',
        layout: 'auth',
        metadata: {
            title: 'Login | Nifty Admin Template',
            description: 'Access your account.',
        },
    },
    {
        path: '/forgot-password',
        name: 'Forgot Password',
        componentKey: 'ForgotPassword',
        layout: 'auth',
        metadata: {
            title: 'Forgot Password | Nifty Admin Template',
            description: 'Request password reset assistance.',
        },
    },
    {
        path: '/reset-password',
        name: 'Reset Password',
        componentKey: 'ResetPassword',
        layout: 'auth',
        metadata: {
            title: 'Reset Password | Nifty Admin Template',
            description: 'Set your new password.',
        },
    },
    {
        path: '/agtables',
        name: 'AgGrid Tables',
        componentKey: 'AgTables',
        layout: 'main',
        metadata: {
            title: 'AgGrid Tables | Nifty Admin Template',
            description: 'Powerful data grid integration.',
        },
    },
    {
        path: '/org/employee-ag-table',
        name: 'Employee List',
        componentKey: 'EmployeeAgTables',
        layout: 'main',
        metadata: {
            title: 'Employee List | Nifty Admin Template',
            description: 'Manage and view employee information.',
        },
    },
    {
        path: '/org/employee-tanstack-table',
        name: 'Employee List (TanStack)',
        componentKey: 'EmployeeTanStackTables',
        layout: 'main',
        metadata: {
            title: 'Employee List TanStack | Nifty Admin Template',
            description: 'Manage and view employee information using TanStack Table.',
        },
    },
    {
        path: '/tanstack-tables',
        name: 'TanStack Tables',
        componentKey: 'TanStackTables',
        layout: 'main',
        metadata: {
            title: 'TanStack Tables | Nifty Admin Template',
            description: 'Modern and flexible table solution with TanStack Table.',
        },
    },
    {
        path: '/forms-general',
        name: 'General Forms',
        componentKey: 'GeneralForm',
        layout: 'main',
        metadata: {
            title: 'General Forms | Nifty Admin Template',
            description: 'Standard form layouts and controls.',
        },
    },
    {
        path: '/error-404',
        name: '404 Error',
        componentKey: 'Error404',
        layout: 'main',
        metadata: {
            title: '404 Page Not Found | Nifty Admin Template',
            description: 'Page not found error page.',
        },
    },
    {
        path: '/error-500',
        name: '500 Error',
        componentKey: 'Error500',
        layout: 'main',
        metadata: {
            title: '500 Internal Server Error | Nifty Admin Template',
            description: 'Internal server error page.',
        },
    },
    {
        path: '/error-403',
        name: '403 Forbidden',
        componentKey: 'Error403',
        layout: 'main',
        metadata: {
            title: '403 Forbidden | Nifty Admin Template',
            description: 'You do not have permission to view this page.',
        },
    },
    {
        path: '/preference',
        name: 'Preference',
        componentKey: 'Preference',
        layout: 'main',
        metadata: {
            title: 'Preference | Nifty Admin Template',
            description: 'User preference settings page.',
        },
    },
    {
        path: '/profile',
        name: 'User Profile',
        componentKey: 'Profile',
        layout: 'main',
        metadata: {
            title: 'User Profile | Nifty Admin Template',
            description: 'View and manage user profile information.',
        },
    },
    {
        path: '/charts-dashboard',
        name: 'Charts Dashboard',
        componentKey: 'ChartsDashboard',
        layout: 'main',
        metadata: {
            title: 'Charts Dashboard | Nifty Admin Template',
            description: 'View and manage charts and dashboards.',
        },
    },
    {
        path: '/leave/me/index',
        name: 'Leave Summary',
        componentKey: 'LeaveDashboard',
        layout: 'main',
        metadata: {
            title: 'Leave Summary | PMS',
            description: 'View and manage your leave requests and balances.',
        },
    },
    {
        path: '/leave/me/policies',
        name: 'Leave Policy Explanation',
        componentKey: 'LeavePolicyPage',
        layout: 'main',
        metadata: {
            title: 'Leave Policy Explanation | PMS',
            description: 'View leave policy details with Next.js themed UI.',
        },
    },
    {
        path: '/leave/me/details',
        name: 'Leave Details',
        componentKey: 'LeaveDetailsPage',
        layout: 'main',
        metadata: {
            title: 'Leave Details | PMS',
            description: 'View leave balance history and policy details.',
        },
    },
    {
        path: '/ewf/default/index',
        name: 'EWF Dashboard',
        componentKey: 'EwfDashboard',
        layout: 'main',
        metadata: {
            title: 'EWF Dashboard | Nifty Admin Template',
            description: 'View EWF contributions, fund performance, and loan outstanding details.',
        },
    },
    {
        path: '/ewf/employee/index',
        name: 'EWF Contributors',
        componentKey: 'EwfEmployeeAgTable',
        layout: 'main',
        metadata: {
            title: 'EWF Contributors | Nifty Admin Template',
            description: 'View and manage EWF OPT-IN and OPT-OUT contributors.',
        },
    },
    {
        path: '/my-profile/change-password',
        name: 'Change Password',
        componentKey: 'ChangePassword',
        layout: 'main',
        metadata: {
            title: 'Change Password | Nifty Admin Template',
            description: 'Change your account password.',
        },
    },
    {
        path: '/lock-screen',
        name: 'Lock Screen',
        componentKey: 'LockScreen',
        layout: 'auth',
        metadata: {
            title: 'Lock Screen | Nifty Admin Template',
            description: 'Lock screen page.',
        },
    },
    {
        path: '/my-profile/change-lock-pin',
        name: 'Change Lock PIN',
        componentKey: 'ChangeLockPin',
        layout: 'main',
        metadata: {
            title: 'Change Lock PIN | Nifty Admin Template',
            description: 'Change your account lock PIN.',
        },
    },
    {
        path: '/me/performance/kpis',
        name: 'Performance KPIs',
        componentKey: 'PerformanceKpis',
        layout: 'main',
        metadata: {
            title: 'Performance KPIs | Nifty Admin Template',
            description: 'View and manage performance KPIs.',
        },
    },
    {
        path: '/me/performance/reviews',
        name: 'Performance Reviews',
        componentKey: 'PerformanceReviews',
        layout: 'main',
        metadata: {
            title: 'Performance Reviews | Nifty Admin Template',
            description: 'View and manage performance reviews.',
        },
    },
    {
        path: '/me/performance/reviews/views/[reviewId]',
        name: 'Performance Review Detail',
        componentKey: 'PerformanceReviewView',
        layout: 'main',
        metadata: {
            title: 'Performance Review Detail | Nifty Admin Template',
            description: 'View performance review detail.',
        },
    },
];

export const getRouteByPath = (path: string): RouteConfig | undefined => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    let normalizedPath = path === '' ? '/' : path;

    if (basePath && normalizedPath.startsWith(basePath)) {
        normalizedPath = normalizedPath.slice(basePath.length) || '/';
    }

    if (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
        normalizedPath = normalizedPath.slice(0, -1);
    }

    return routes.find((route) => route.path === normalizedPath);
        
 };
