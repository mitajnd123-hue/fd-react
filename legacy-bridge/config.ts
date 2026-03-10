/**
 * Legacy Project Configuration
 * 
 * This file centralizes all settings related to the Yii2 Bridge.
 * To remove the bridge in the future, simply update or remove these settings.
 */

export const LEGACY_CONFIG = {
    // The base URL of the old Yii2 project
    backendUrl: process.env.BACKEND_URL,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH,

    // Base domain for sharing cookies (e.g., .local.io)
    // Leave empty for current domain only
    cookieDomain: process.env.COOKIE_DOMAIN,

    // List of modules that should be proxied to the legacy backend
    modules: [
        'attendance',
        'performance',
        'site',
        'ewf',
        'helpdesk',
        'aps',
        'timesheet',
        'admin',
        'pms',
        'leave',
        // 'myprofile',
        // 'org',
        'act-teams',
        'activity-year',
        'auction',
        'act-year-team',
        'act-team-player',
        'act-category',
    ],

    // Whether the failover mechanism is active
    isFailoverEnabled: true,

    // Legacy paths already migrated to Next.js and should NOT fail over
    migratedPaths: [
        '/ewf/default/index',
        '/ewf/employee/index',
    ],
};
