'use client';

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

type LoadingScope = 'viewport' | 'content';

interface LoadingContextType {
    isLoading: boolean;
    isViewportLoading: boolean;
    isAppInitialLoad: boolean;
    showLoading: (scope?: LoadingScope) => void;
    hideLoading: (scope?: LoadingScope) => void;
    setForceViewport: (force: boolean) => void;
    setAppInitialLoad: (val: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
    const [contentLoadingCount, setContentLoadingCount] = useState(0);
    const [viewportLoadingCount, setViewportLoadingCount] = useState(0);
    const [isInitialHydration, setIsInitialHydration] = useState(true);
    const [isForcedViewport, setIsForcedViewport] = useState(false);
    const [isAppInitialLoad, setIsAppInitialLoad] = useState(true);

    // After first mount, stop forcing the viewport loading
    useEffect(() => {
        setIsInitialHydration(false);
    }, []);

    const showLoading = useCallback((scope: LoadingScope = 'content') => {
        if (scope === 'viewport') {
            setViewportLoadingCount((prev) => prev + 1);
        } else {
            setContentLoadingCount((prev) => prev + 1);
        }
    }, []);

    const hideLoading = useCallback((scope: LoadingScope = 'content') => {
        if (scope === 'viewport') {
            setViewportLoadingCount((prev) => (prev > 0 ? prev - 1 : 0));
        } else {
            setContentLoadingCount((prev) => (prev > 0 ? prev - 1 : 0));
        }
    }, []);

    const setForceViewport = useCallback((force: boolean) => {
        setIsForcedViewport(force);
    }, []);

    const setAppInitialLoad = useCallback((val: boolean) => {
        setIsAppInitialLoad(val);
    }, []);

    // isLoading has a slight "settle" delay to prevent content flicker
    const [isUIContentLoading, setIsUIContentLoading] = useState(false);
    useEffect(() => {
        if (contentLoadingCount > 0) {
            setIsUIContentLoading(true);
        } else {
            const timer = setTimeout(() => setIsUIContentLoading(false), 200);
            return () => clearTimeout(timer);
        }
    }, [contentLoadingCount]);

    const isLoading = isUIContentLoading;
    const isViewportLoading = viewportLoadingCount > 0 || isInitialHydration || isForcedViewport;

    return (
        <LoadingContext.Provider value={{ isLoading, isViewportLoading, isAppInitialLoad, showLoading, hideLoading, setForceViewport, setAppInitialLoad }}>
            {children}
        </LoadingContext.Provider>
    );
}



export function useLoading() {
    const context = useContext(LoadingContext);
    if (context === undefined) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
}

