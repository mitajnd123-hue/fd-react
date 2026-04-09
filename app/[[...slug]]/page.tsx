'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useSyncExternalStore } from 'react';
import { getRouteByPath } from '@/routes/config';
import { componentMap } from '@/routes/components';
import { getThemeComponents } from '@/themes';
import ErrorPage from '@/themes/nifty/components/view/error-page/error';
import { isYiiLegacyPath, redirectToYii } from '@/legacy-bridge';
import { isAuthenticated, isLogoutInProgress } from '@/utils/auth';
import { useAutoLogin } from '@/hooks/auth/login/useAutoLogin';
import { useLoading } from '@/themes/nifty/context/LoadingContext';



const {
    MainLayout: DefaultMainLayout,
    LoginLayout: DefaultLoginLayout,
    PageMetadata,
} = getThemeComponents();

export default function DynamicPage() {
    const path = usePathname();
    const router = useRouter();
    const isHydrated = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    );
    const { isProcessingAutoLogin } = useAutoLogin();

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const normalizedPath =
        basePath && path.startsWith(basePath)
            ? (path.slice(basePath.length) || '/')
            : path;

    const route = getRouteByPath(normalizedPath);
    const isErrorRoute =
        route?.componentKey === 'Error404' || route?.componentKey === 'Error500' || route?.componentKey === 'Error403';
    const isAuthRoute =
        route?.layout === 'auth' ||
        normalizedPath === '/login' ||
        normalizedPath === '/forgot-password' ||
        normalizedPath === '/reset-password' ||
        normalizedPath === '/encrypt-decrypt-tool' ||
        normalizedPath === '/lock-screen' ||
        normalizedPath === '/forgot-lock-pin' ||
        normalizedPath === '/system-check';
    const isUserAuthenticated = isHydrated ? isAuthenticated() : false;

    useEffect(() => {
        if (!isHydrated) return;
        if (isProcessingAutoLogin) return;
        if (!isAuthRoute && !isUserAuthenticated && !isLogoutInProgress()) {
            router.replace('/login');
        }
    }, [isAuthRoute, isHydrated, isProcessingAutoLogin, isUserAuthenticated, router]);

    const { showLoading, hideLoading } = useLoading();

    useEffect(() => {
        if ((!isHydrated || isProcessingAutoLogin) && !isAuthRoute) {
            showLoading('viewport');
        } else {
            hideLoading('viewport');
        }
        return () => hideLoading('viewport');
    }, [isHydrated, isProcessingAutoLogin, isAuthRoute, showLoading, hideLoading]);

    if ((!isHydrated || isProcessingAutoLogin) && !isAuthRoute) {
        return null;
    }


    if (!isAuthRoute && !isProcessingAutoLogin && !isUserAuthenticated) {
        return null;
    }

    const getStatusFromComponentKey = (key?: string) => {
        if (key === 'Error403') return 403;
        if (key === 'Error404') return 404;
        if (key === 'Error500') return 500;
        return 500;
    };

    if (!route) {
        // Switch bridge: client-side failover to Yii when this route belongs to legacy modules.
        if (typeof window !== 'undefined' && isYiiLegacyPath(path)) {
            redirectToYii(path);
            return null;
        }

        const ErrorComponent = componentMap['Error404'];
        const error404Content = ErrorComponent ? <ErrorComponent /> : <ErrorPage errorCode={404} />;
        return (
            <DefaultMainLayout>
                <PageMetadata title='404 - Page Not Found' description='The requested page does not exist.' />
                {error404Content}
            </DefaultMainLayout>
        );
    }

    const Component = componentMap[route.componentKey];

    if (!Component) {
        const ErrorComponent = componentMap['Error500'];
        const error500Content = ErrorComponent ? <ErrorComponent /> : <ErrorPage errorCode={500} />;
        return (
            <DefaultMainLayout>
                <PageMetadata
                    title='500 - Internal Server Error'
                    description={`Component for ${route.componentKey} not found`}
                />
                {error500Content}
            </DefaultMainLayout>
        );
    }

    // Error pages
    if (isErrorRoute) {
        const errorCode = getStatusFromComponentKey(route.componentKey) as 403 | 404 | 500;
        return (
            <DefaultMainLayout>
                <PageMetadata
                    title={route.metadata?.title || 'Error'}
                    description={route.metadata?.description || 'Error occurred.'}
                />
                <ErrorPage errorCode={errorCode} />
            </DefaultMainLayout>
        );
    }

    if (route.layout === 'auth') {
        return (
            <DefaultLoginLayout>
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
        <DefaultMainLayout>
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
