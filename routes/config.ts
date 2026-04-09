import { RouteConfig } from './types';

export const routes: RouteConfig[] = [
    {
        path: '/',
        name: 'Dashboard',
        componentKey: 'Dashboard',
        layout: 'main',
        metadata: {
            title: 'Dashboard | NuHR',
            description: 'Overview of your application statistics and performance.',
        },
    },
    {
        path: '/login',
        name: 'Login',
        componentKey: 'Login',
        layout: 'auth',
        metadata: {
            title: 'Login | NuHR',
            description: 'Access your account.',
        },
    },
    {
        path: '/forgot-password',
        name: 'Forgot Password',
        componentKey: 'ForgotPassword',
        layout: 'auth',
        metadata: {
            title: 'Forgot Password | NuHR',
            description: 'Request password reset assistance.',
        },
    },
    {
        path: '/reset-password',
        name: 'Reset Password',
        componentKey: 'ResetPassword',
        layout: 'auth',
        metadata: {
            title: 'Reset Password | NuHR',
            description: 'Set your new password.',
        },
    },
    {
        path: '/agtables',
        name: 'AgGrid Tables',
        componentKey: 'AgTables',
        layout: 'main',
        metadata: {
            title: 'AgGrid Tables | NuHR',
            description: 'Powerful data grid integration.',
        },
    },
    {
        path: '/org/employee-ag-table',
        name: 'Employee List',
        componentKey: 'EmployeeAgTables',
        layout: 'main',
        metadata: {
            title: 'Employee List | NuHR',
            description: 'Manage and view employee information.',
        },
    },
    {
        path: '/org/employee-tanstack-table',
        name: 'Employee List (TanStack)',
        componentKey: 'EmployeeTanStackTables',
        layout: 'main',
        metadata: {
            title: 'Employee List TanStack | NuHR',
            description: 'Manage and view employee information using TanStack Table.',
        },
    },
    {
        path: '/org/employee-list',
        name: 'Employee List',
        componentKey: 'EmployeeListTables',
        layout: 'main',
        metadata: {
            title: 'Employee List | NuHR',
            description: 'Manage and view employee information in a simple list view.',
        },
    },
    {
        path: '/org/employee-edit',
        name: 'Edit Employee',
        componentKey: 'EmployeeEdit',
        layout: 'main',
        metadata: {
            title: 'Edit Employee | NuHR',
            description: 'Edit employee information.',
        },
    },
    {
        path: '/org/employee-create',
        name: 'Create Employee',
        componentKey: 'EmployeeCreate',
        layout: 'main',
        metadata: {
            title: 'Create Employee | NuHR',
            description: 'Create a new employee record.',
        },
    },
    {
        path: '/tanstack-tables',
        name: 'TanStack Tables',
        componentKey: 'TanStackTables',
        layout: 'main',
        metadata: {
            title: 'TanStack Tables | NuHR',
            description: 'Modern and flexible table solution with TanStack Table.',
        },
    },
    {
        path: '/forms-general',
        name: 'General Forms',
        componentKey: 'GeneralForm',
        layout: 'main',
        metadata: {
            title: 'General Forms | NuHR',
            description: 'Standard form layouts and controls.',
        },
    },
    {
        path: '/error-404',
        name: '404 Error',
        componentKey: 'Error404',
        layout: 'main',
        metadata: {
            title: '404 Page Not Found | NuHR',
            description: 'Page not found error page.',
        },
    },
    {
        path: '/error-500',
        name: '500 Error',
        componentKey: 'Error500',
        layout: 'main',
        metadata: {
            title: '500 Internal Server Error | NuHR',
            description: 'Internal server error page.',
        },
    },
    {
        path: '/error-403',
        name: '403 Forbidden',
        componentKey: 'Error403',
        layout: 'main',
        metadata: {
            title: '403 Forbidden | NuHR',
            description: 'You do not have permission to view this page.',
        },
    },
    {
        path: '/preference',
        name: 'Preference',
        componentKey: 'Preference',
        layout: 'main',
        metadata: {
            title: 'Preference | NuHR',
            description: 'User preference settings page.',
        },
    },
    {
        path: '/profile',
        name: 'User Profile',
        componentKey: 'Profile',
        layout: 'main',
        metadata: {
            title: 'User Profile | NuHR',
            description: 'View and manage user profile information.',
        },
    },
    {
        path: '/charts-dashboard',
        name: 'Charts Dashboard',
        componentKey: 'ChartsDashboard',
        layout: 'main',
        metadata: {
            title: 'Charts Dashboard | NuHR',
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
        path: '/ewf/default/index',
        name: 'EWF Dashboard',
        componentKey: 'EwfDashboard',
        layout: 'main',
        metadata: {
            title: 'EWF Dashboard | NuHR',
            description: 'View EWF contributions, fund performance, and loan outstanding details.',
        },
    },
    {
        path: '/ewf/employee/index',
        name: 'EWF Contributors',
        componentKey: 'EwfEmployeeAgTable',
        layout: 'main',
        metadata: {
            title: 'EWF Contributors | NuHR',
            description: 'View and manage EWF OPT-IN and OPT-OUT contributors.',
        },
    },
    {
        path: '/my-profile/change-password',
        name: 'Change Password',
        componentKey: 'ChangePassword',
        layout: 'main',
        metadata: {
            title: 'Change Password | NuHR',
            description: 'Change your account password.',
        },
    },
    {
        path: '/me/attendance',
        name: 'Me Attendance',
        componentKey: 'MeAttendance',
        layout: 'main',
        metadata: {
            title: 'Me Attendance | NuHR',
            description: 'View and manage your attendance records.',
        },
    },
    {
        path: '/org/attendance',
        name: 'Organization Attendance',
        componentKey: 'OrgAttendance',
        layout: 'main',
        metadata: {
            title: 'Organization Attendance | NuHR',
            description: 'View and manage organization attendance records.',
        },
    },
    {
        path: '/me/attendance/custom-punch-in-out',
        name: 'Custom Punch In/Out',
        componentKey: 'AttendanceCustomPunchInOut',
        layout: 'main',
        metadata: {
            title: 'Custom Punch In/Out | NuHR',
            description: 'View and manage custom punch in/out records.',
        },
    },
    {
        path: '/lock-screen',
        name: 'Lock Screen',
        componentKey: 'LockScreen',
        layout: 'auth',
        metadata: {
            title: 'Lock Screen | NuHR',
            description: 'Lock screen page.',
        },
    },
    {
        path: '/forgot-lock-pin',
        name: 'Forgot Lock PIN',
        componentKey: 'ForgotLockPin',
        layout: 'auth',
        metadata: {
            title: 'Forgot Lock PIN | NuHR',
            description: 'Forgot lock PIN page.',
        },
    },
    {
        path: '/my-profile/change-lock-pin',
        name: 'Change Lock PIN',
        componentKey: 'ChangeLockPin',
        layout: 'main',
        metadata: {
            title: 'Change Lock PIN | NuHR',
            description: 'Change your account lock PIN.',
        },
    },
    {
        path: '/me/performance/dashboard',
        name: 'Performance Dashboard',
        componentKey: 'PerformanceDashboard',
        layout: 'main',
        metadata: {
            title: 'My Performance Dashboard | NuHR',
            description: 'View me performance dashboard summary and chart insights.',
        },
    },
    {
        path: '/me/performance/kpis',
        name: 'Performance KPIs',
        componentKey: 'PerformanceKpis',
        layout: 'main',
        metadata: {
            title: 'My KPIs | NuHR',
            description: 'View and manage performance KPIs.',
        },
    },
    {
        path: '/me/performance/reviews',
        name: 'Performance Reviews',
        componentKey: 'PerformanceReviews',
        layout: 'main',
        metadata: {
            title: 'My Reviews | NuHR',
            description: 'View and manage performance reviews.',
        },
    },
    {
        path: '/me/performance/reviews/views',
        name: 'My Performance Review Detail',
        componentKey: 'PerformanceReviewView',
        layout: 'main',
        metadata: {
            title: 'My Review Details | NuHR',
            description: 'View performance review detail.',
        },
    },
    {
        path: '/me/ewf',
        name: 'EWF My Dashboard',
        componentKey: 'EwfMyIndex',
        layout: 'main',
        metadata: {
            title: 'EWF Dashboard | NuHR',
            description: 'View your EWF contributions and summary.',
        },
    },
    {
        path: '/me/ewf/loan',
        name: 'EWF My Loan',
        componentKey: 'EwfMyLoan',
        layout: 'main',
        metadata: {
            title: 'EWF Loan | NuHR',
            description: 'View your EWF loan summary and details.',
        },
    },
    {
        path: '/act-year-team',
        name: 'Activity Year Teams',
        componentKey: 'ActYearTeamList',
        layout: 'main',
        metadata: {
            title: 'Activity Year Teams | NuHR',
            description: 'Static Activity Year Team page.',
        },
    },
    {
        path: '/act-year-team/edit',
        name: 'Edit Activity Year Team',
        componentKey: 'ActYearTeamEdit',
        layout: 'main',
        metadata: {
            title: 'Edit Activity Year Team | NuHR',
            description: 'Edit Activity Year Team page.',
        },
    },
    {
        path: '/act-year-team/players',
        name: 'Activity Year Team Players',
        componentKey: 'ActYearTeamPlayers',
        layout: 'main',
        metadata: {
            title: 'Activity Year Team Players | NuHR',
            description: 'View players of an Activity Year Team.',
        },
    },
    {
        path: '/act-category',
        name: 'Auction Categories',
        componentKey: 'AuctionCategoryTable',
        layout: 'main',
        metadata: {
            title: 'Auction Categories | NuHR',
            description: 'View auction category setup and bidding slabs.',
        },
    },
    {
        path: '/act-category/view',
        name: 'View Auction Category',
        componentKey: 'AuctionCategoryView',
        layout: 'main',
        metadata: {
            title: 'View Auction Category | NuHR',
            description: 'View details of selected auction category.',
        },
    },
    {
        path: '/act-category/update',
        name: 'Update Auction Category',
        componentKey: 'AuctionCategoryUpdate',
        layout: 'main',
        metadata: {
            title: 'Update Auction Category | NuHR',
            description: 'Update selected auction category details.',
        },
    },
    {
        path: '/act-category/create',
        name: 'Create Auction Category',
        componentKey: 'AuctionCategoryCreate',
        layout: 'main',
        metadata: {
            title: 'Create Auction Category | NuHR',
            description: 'Create a new auction category with year and auction mapping.',
        },
    },
    {
        path: '/auction/players',
        name: 'Auction Players',
        componentKey: 'AuctionPlayersList',
        layout: 'main',
        metadata: {
            title: 'Auction Players | NuHR',
            description: 'List players assigned in teams with team and player-name filters.',
        },
    },
    {
        path: '/auction/config',
        name: 'Auction Configuration',
        componentKey: 'AuctionConfigurationList',
        layout: 'main',
        metadata: {
            title: 'Auction Configuration | NuHR',
            description: 'Auction configuration list and limits.',
        },
    },
    {
        path: '/auction/config/edit',
        name: 'Edit Auction Configuration',
        componentKey: 'AuctionConfigurationEdit',
        layout: 'main',
        metadata: {
            title: 'Edit Auction Configuration | NuHR',
            description: 'Edit auction configuration values.',
        },
    },
    {
        path: '/auction/players/add',
        name: 'Add Auction Players',
        componentKey: 'AddAuctionPlayers',
        layout: 'main',
        metadata: {
            title: 'Add Auction Players | NuHR',
            description: 'Assign UNSOLD players to a selected team.',
        },
    },
    {
        path: '/summary',
        name: 'Team Summary',
        componentKey: 'TeamSummary',
        layout: 'main',
        metadata: {
            title: 'Team Summary | NuHR',
            description: 'View and manage team summary details and performance data.',
        },
    },
    {
        path: '/encrypt-decrypt-tool',
        name: 'Encrypt / Decrypt Tool',
        componentKey: 'EncryptDecryptTool',
        layout: 'auth',
        metadata: {
            title: 'Encrypt / Decrypt Tool | NuHR',
            description: 'Test AES encryption and decryption of payloads.',
        },
    },
    {
        path: '/document',
        name: 'Document',
        componentKey: 'Document',
        layout: 'auth',
        metadata: {
            title: 'Document | NuHR',
            description: 'View and manage documents.',
        },
    },
    {
        path: '/system-check',
        name: 'System Requirements Check',
        componentKey: 'SystemCheck',
        layout: 'auth',
        metadata: {
            title: 'System Requirements Check | NuHR',
            description: 'Verify that all system requirements (PHP, Composer, Node.js, npm, vhost) are met.',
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
