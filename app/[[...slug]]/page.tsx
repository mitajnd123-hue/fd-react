'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { getRouteByPath } from '@/routes/config';
import { componentMap } from '@/routes/components';
import { getThemeComponents } from '@/themes';
import ErrorPage from '@/themes/nifty/components/view/error-page/error';
import { LEGACY_CONFIG } from '@/legacy-bridge';
import { isAuthenticated } from '@/utils/auth';


const {
    MainLayout: DefaultMainLayout,
    LoginLayout: DefaultLoginLayout,
    PageMetadata,
} = getThemeComponents();

export default function DynamicPage() {
    const path = usePathname();
    const router = useRouter();
    const [isHydrated, setIsHydrated] = useState(false);

    const route = getRouteByPath(path);
    const isErrorRoute =
        route?.componentKey === 'Error404' || route?.componentKey === 'Error500' || route?.componentKey === 'Error403';
    const isAuthRoute = route?.layout === 'auth' || path === '/login';
    const isUserAuthenticated = isHydrated ? isAuthenticated() : false;

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (!isHydrated) return;
        if (!isAuthRoute && !isUserAuthenticated) {
            router.replace('/login');
        }
    }, [isAuthRoute, isHydrated, isUserAuthenticated, router]);

    if (!isHydrated && !isAuthRoute) {
        return null;
    }

    if (!isAuthRoute && !isUserAuthenticated) {
        return null;
    }

    const getStatusFromComponentKey = (key?: string) => {
        if (key === 'Error403') return 403;
        if (key === 'Error404') return 404;
        if (key === 'Error500') return 500;
        return 500;
    };

    if (!route) {
        // Failover to Yii2 backend if route not found in Next.js
        if (typeof window !== 'undefined') {
            const isLegacyModule = LEGACY_CONFIG.modules.some((module: string) =>
                path.startsWith(`/${module}`)
            );

            if (isLegacyModule && LEGACY_CONFIG.isFailoverEnabled) {
                window.location.href = `${LEGACY_CONFIG.backendUrl}${path}`;
                return null;
            }
        }

        const ErrorComponent = componentMap['Error404'];
        const Fallback404: React.FC = () => <ErrorPage errorCode={404} />;
        const Render404: React.FC = () => <ErrorComponent />;
        return (
            <DefaultMainLayout key={`404-${path}`}>
                <PageMetadata title='404 - Page Not Found' description='The requested page does not exist.' />
                {ErrorComponent ? <Render404 /> : <Fallback404 />}
            </DefaultMainLayout>
        );
    }

    const Component = componentMap[route.componentKey];

    if (!Component) {
        const ErrorComponent = componentMap['Error500'];
        const Fallback500: React.FC = () => <ErrorPage errorCode={500} />;
        const Render500: React.FC = () => <ErrorComponent />;
        return (
            <DefaultMainLayout key={`500-${path}`}>
                <PageMetadata
                    title='500 - Internal Server Error'
                    description={`Component for ${route.componentKey} not found`}
                />
                {ErrorComponent ? <Render500 /> : <Fallback500 />}
            </DefaultMainLayout>
        );
    }

    // Error pages
    if (isErrorRoute) {
        const errorCode = getStatusFromComponentKey(route.componentKey) as 403 | 404 | 500;
        const RenderError: React.FC = () => <ErrorPage errorCode={errorCode} />;
        return (
            <DefaultMainLayout key={path}>
                <PageMetadata
                    title={route.metadata?.title || 'Error'}
                    description={route.metadata?.description || 'Error occurred.'}
                />
                <RenderError />
            </DefaultMainLayout>
        );
    }

    if (route.layout === 'auth') {
        return (
            <DefaultLoginLayout key={path}>
                {route.metadata && (
                    <PageMetadata
                        title={route.metadata.title || ''}
                        description={route.metadata.description || ''}
                    />
                )}
                <Component />
            </DefaultLoginLayout>
        );
    }

    return (
        <DefaultMainLayout key={path}>
            {route.metadata && (
                <PageMetadata
                    title={route.metadata.title || ''}
                    description={route.metadata.description || ''}
                />
            )}
            <Component />
        </DefaultMainLayout>
    );
}
