'use client';

import { useEffect, ReactNode, useRef } from 'react';
import { usePageHeader, BreadcrumbItem } from '../../context/PageHeaderContext';

interface PageHeaderProps {
    title?: string;
    breadcrumbs?: BreadcrumbItem[];
    heading?: ReactNode;
    isHideBreadcrumb?: boolean;
}

export default function PageHeader({
    title = '',
    breadcrumbs = [],
    heading = null,
    isHideBreadcrumb = false
}: PageHeaderProps) {
    const {
        setTitle,
        setBreadcrumbs,
        setHeading,
        setIsHideBreadcrumb
    } = usePageHeader();

    const prevRef = useRef<{
        title: string;
        breadcrumbs: BreadcrumbItem[];
        heading: ReactNode | null;
        isHideBreadcrumb: boolean;
    } | null>(null);

    const areBreadcrumbsEqual = (a: BreadcrumbItem[], b: BreadcrumbItem[]) => {
        if (a === b) return true;
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i += 1) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    };

    useEffect(() => {
        const prev = prevRef.current;
        const shouldUpdate =
            !prev ||
            prev.title !== title ||
            prev.heading !== heading ||
            prev.isHideBreadcrumb !== isHideBreadcrumb ||
            !areBreadcrumbsEqual(prev.breadcrumbs, breadcrumbs);

        if (shouldUpdate) {
            setTitle(title);
            setBreadcrumbs(breadcrumbs);
            setHeading(heading);
            setIsHideBreadcrumb(isHideBreadcrumb);

            prevRef.current = {
                title,
                breadcrumbs,
                heading,
                isHideBreadcrumb,
            };
        }

        return () => {
            // Reset to defaults when the page component unmounts
            setTitle('');
            setBreadcrumbs([]);
            setHeading(null);
            setIsHideBreadcrumb(false);
            prevRef.current = null;
        };
    }, [title, breadcrumbs, heading, isHideBreadcrumb, setTitle, setBreadcrumbs, setHeading, setIsHideBreadcrumb]);

    return null;
}
