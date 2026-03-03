'use client';

import { ACTIVE_THEME } from './theme.config';

// Nifty Theme Components
import NiftyMainLayout from './nifty/components/layout/main/MainLayout';
import NiftyLoginLayout from './nifty/components/layout/auth/LoginLayout';
import NiftyPageMetadata from './nifty/components/common/PageMetadata';

// Demo Theme Components
import DemoMainLayout from './demo/MainLayout';
import DemoLoginLayout from './demo/LoginLayout';

type ThemeComponents = {
    MainLayout: React.ComponentType<{ children: React.ReactNode }>;
    LoginLayout: React.ComponentType<{ children: React.ReactNode }>;
    PageMetadata: React.ComponentType<{ title: string; description: string }>;
};

// Theme component registry
const themes: Record<string, ThemeComponents> = {
    nifty: {
        MainLayout: NiftyMainLayout,
        LoginLayout: NiftyLoginLayout,
        PageMetadata: NiftyPageMetadata,
    },
    demo: {
        // For demo, we might fallback to nifty for missing components
        MainLayout: DemoMainLayout,
        LoginLayout: DemoLoginLayout,
        PageMetadata: NiftyPageMetadata,
    }
};

/**
 * Get the current theme components based on ACTIVE_THEME
 */
export const getThemeComponents = () => {
    return themes[ACTIVE_THEME] || themes.nifty;
};

export { ACTIVE_THEME };
