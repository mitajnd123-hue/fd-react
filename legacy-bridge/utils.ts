/**
 * Legacy Bridge Utility
 * 
 * Manages synchronization between Next.js and Yii2.
 */

import { LEGACY_CONFIG } from './config';

/**
 * Checks if a path should be handled by the legacy system
 */
export function isLegacyPath(path: string): boolean {
    if (LEGACY_CONFIG.migratedPaths.includes(path)) {
        return false;
    }
    const firstSegment = path.split('/')[1];
    return LEGACY_CONFIG.modules.includes(firstSegment);
}

/**
 * Synchronizes authentication state with the legacy backend via cookies
 */
export function syncLegacyAuth(accessToken: string | null): void {
    if (typeof window === 'undefined') return;

    const hostname = window.location.hostname;
    const domainParts = hostname.split('.');
    const baseDomain = domainParts.length >= 2 ? domainParts.slice(-2).join('.') : '';

    // Configured domain
    const configDomain = LEGACY_CONFIG.cookieDomain || '';

    const expiry = '; max-age=31536000; path=/; SameSite=Lax';

    if (accessToken) {
        // Set cookies for legacy backend access
        const setDomain = configDomain ? `; domain=${configDomain}` : '';
        document.cookie = `access_token=${accessToken}${expiry}${setDomain}`;
        document.cookie = `authToken=true${expiry}${setDomain}`;
    } else {
        // Clear all session-related cookies aggressively
        const cookiesToClear = [
            'access_token',
            'authToken',
            'refresh_token',
            '_csrf',
            '_identity',
            'PHPSESSID',
            'logout_signal',
            'userRole',
            'identity',
            'session_id'
        ];

        // Variants of domains to try clearing
        const domainsToTry = [
            '', // No domain (host-only)
            hostname,
            `.${hostname}`,
            configDomain,
            `.${configDomain}`,
            baseDomain,
            `.${baseDomain}`
        ].filter(Boolean);

        cookiesToClear.forEach(cookieName => {
            domainsToTry.forEach(d => {
                const dStr = d ? `; domain=${d}` : '';
                document.cookie = `${cookieName}=; path=/; max-age=0${dStr}`;
                // Also try without path just in case, though path=/ is standard
                document.cookie = `${cookieName}=; max-age=0${dStr}`;
            });
        });

        // Final fallback: clear common variants
        document.cookie = "PHPSESSID=; path=/; max-age=0";
        document.cookie = "_csrf=; path=/; max-age=0";
    }
}

/**
 * Redirects to the legacy backend for a specific path
 */
export function redirectToLegacy(path: string): void {
    if (typeof window === 'undefined') return;
    window.location.href = `${LEGACY_CONFIG.backendUrl}${path}`;
}
