'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface BreadcrumbItem {
    label: ReactNode;
    url?: string;
    active?: boolean;
}

interface PageHeaderContextType {
    breadcrumbs: BreadcrumbItem[];
    setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void;
    title: string;
    setTitle: (title: string) => void;
    heading: ReactNode | null;
    setHeading: (heading: ReactNode | null) => void;
    isHideBreadcrumb: boolean;
    setIsHideBreadcrumb: (hide: boolean) => void;
}

const PageHeaderContext = createContext<PageHeaderContextType | undefined>(undefined);

export function PageHeaderProvider({ children }: { children: ReactNode }) {
    const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
    const [title, setTitle] = useState<string>('');
    const [heading, setHeading] = useState<ReactNode | null>(null);
    const [isHideBreadcrumb, setIsHideBreadcrumb] = useState<boolean>(false);

    return (
        <PageHeaderContext.Provider
            value={{
                breadcrumbs,
                setBreadcrumbs,
                title,
                setTitle,
                heading,
                setHeading,
                isHideBreadcrumb,
                setIsHideBreadcrumb,
            }}
        >
            {children}
        </PageHeaderContext.Provider>
    );
}

export function usePageHeader() {
    const context = useContext(PageHeaderContext);
    if (context === undefined) {
        throw new Error('usePageHeader must be used within a PageHeaderProvider');
    }
    return context;
}
