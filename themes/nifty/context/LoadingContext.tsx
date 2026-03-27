'use client';

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

type LoadingScope = 'viewport' | 'content';

interface LoadingContextType {
    isLoading: boolean;
    isViewportLoading: boolean;
    showLoading: (scope?: LoadingScope) => void;
    hideLoading: (scope?: LoadingScope) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
    const [contentLoadingCount, setContentLoadingCount] = useState(0);
    const [viewportLoadingCount, setViewportLoadingCount] = useState(0);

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

    const isLoading = contentLoadingCount > 0;
    const isViewportLoading = viewportLoadingCount > 0;

    return (
        <LoadingContext.Provider value={{ isLoading, isViewportLoading, showLoading, hideLoading }}>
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

