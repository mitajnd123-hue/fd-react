
import { ACTIVE_THEME, THEME_CONFIG, ThemeName } from '../theme.config';

/**
 * Returns the base path for theme assets.
 * 
 * @param themeName - Optional theme name. Defaults to the ACTIVE_THEME.
 * @returns The base path (e.g., "/nifty/assets")
 */
export function getAssetBase(themeName?: string): string {
    const theme = themeName || ACTIVE_THEME;
    const config = THEME_CONFIG[theme as ThemeName];

    // If theme is found in config, use its assetBase, otherwise follow the convention.
    return config?.assetBase || `/${theme}/assets`;
}

/**
 * Resolves a relative path to a full asset path based on the theme.
 * 
 * @param path - The relative path to the asset (e.g., "/css/bootstrap.min.css")
 * @param themeName - Optional theme name. Defaults to the ACTIVE_THEME.
 * @returns The full path (e.g., "/nifty/assets/css/bootstrap.min.css")
 */
export function assetPath(path: string, themeName?: string): string {
    const base = getAssetBase(themeName);
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
}
