
/**
 * THEME CONFIGURATION
 * 
 * This file serves as the single source of truth for theme management.
 * The current architecture supports multiple themes by switching the ACTIVE_THEME.
 */

// Get base path from environment variable
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const THEME_CONFIG = {
    /**
     * Default Nifty Theme
     * Assets: /public/nifty/assets
     */
    nifty: {
        id: 'nifty',
        name: 'Nifty Default',
        assetBase: `${BASE_PATH}/nifty/assets`,
    },
    /**
     * Demo Theme (Example for future themes)
     * Assets: /public/demo/assets
     */
    demo: {
        id: 'demo',
        name: 'Demo Corporate',
        assetBase: `${BASE_PATH}/demo/assets`,
    },
    // Add future themes here...
};

export type ThemeName = keyof typeof THEME_CONFIG;

const ENV_ACTIVE_THEME = process.env.NEXT_PUBLIC_ACTIVE_THEME;

// Currently active theme. Set NEXT_PUBLIC_ACTIVE_THEME in env to switch globally.
export const ACTIVE_THEME: ThemeName =
    ENV_ACTIVE_THEME && ENV_ACTIVE_THEME in THEME_CONFIG
        ? (ENV_ACTIVE_THEME as ThemeName)
        : 'demo';

/**
 * Helper to get the current theme configuration.
 */
export const getCurrentTheme = () => THEME_CONFIG[ACTIVE_THEME as ThemeName];

/**
 * Helper to get asset path with base path prefix.
 * @param path - Relative path to the asset
 * @returns Full path including base path
 */
export const getAssetPath = (path: string) => {
    // Remove leading slash if present to avoid double slashes
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return BASE_PATH ? `${BASE_PATH}/${cleanPath}` : `/${cleanPath}`;
};

/**
 * Helper to get themed asset path.
 * @param assetPath - Path relative to theme's asset base
 * @returns Full path including base path and theme
 */
export const getThemedAssetPath = (assetPath: string) => {
    const theme = getCurrentTheme();
    const cleanPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
    return `${theme.assetBase}/${cleanPath}`;
};