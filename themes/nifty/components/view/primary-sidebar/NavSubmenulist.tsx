"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SubItem {
    label: string;
    path?: string;
    isExternal?: boolean;
    badge?: {
        text: string;
        color: string;
    };
    disabled?: boolean;
    subItems?: SubItem[]; // Nested submenus 
}

interface NavSubmenulistProps {
    items: SubItem[];
    currentPath: string;
}

const normalizePath = (path: string) => {
    if (!path) return '';
    let normalized = path.replace(/^\.\//, '/');
    if (normalized.endsWith('.html')) {
        normalized = normalized.replace(/\.html$/, '');
    }
    return normalized;
};

export default function NavSubmenulist({ items, currentPath }: NavSubmenulistProps) {
    const router = useRouter();
    // FIX: prevent full reload, use Next navigation
    const handleInternalClick = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        router.push(href);
    };
    return (
        <ul className="mininav-content nav collapse">
            <li data-popper-arrow="" className="arrow" />
            {items.map((item, index) => {
                const normalizedItemPath = item.path ? normalizePath(item.path) : '';
                const hasNestedSubItems = item.subItems && item.subItems.length > 0;
                const isSubActive = item.subItems?.some(sub => sub.path && normalizePath(sub.path) === currentPath);
                const isActive = currentPath === normalizedItemPath || isSubActive;

                return (
                    <li key={index} className={`nav-item ${hasNestedSubItems ? 'has-sub' : ''}`}>
                        {hasNestedSubItems ? (
                            <>
                                {/* FIX: prevent full reload, use Next navigation */}
                                <Link
                                    href={normalizedItemPath}
                                    onClickCapture={normalizedItemPath ? handleInternalClick(normalizedItemPath) : undefined}
                                    className={`mininav-toggle nav-link ${isActive ? 'active' : 'collapsed'} ${item.badge ? 'd-flex align-items-center' : ''} ${item.disabled ? 'disabled' : ''}`}
                                    tabIndex={item.disabled ? -1 : undefined}
                                    aria-disabled={item.disabled ? 'true' : undefined}
                                >
                                    {item.label}
                                    {item.badge && (
                                        <span className={`badge bg-${item.badge.color} ms-auto`}>{item.badge.text}</span>
                                    )}
                                </Link>
                                <NavSubmenulist items={item.subItems!} currentPath={currentPath} />
                            </>
                        ) : item.isExternal ? (
                            <Link
                                href={normalizedItemPath}
                                className={`nav-link ${currentPath === normalizedItemPath ? 'active' : ''} ${item.badge ? 'd-flex align-items-center' : ''} ${item.disabled ? 'disabled' : ''}`}
                                tabIndex={item.disabled ? -1 : undefined}
                                aria-disabled={item.disabled ? 'true' : undefined}
                            >
                                {item.label}
                                {item.badge && (
                                    <span className={`badge bg-${item.badge.color} ms-auto`}>{item.badge.text}</span>
                                )}
                            </Link>
                        ) : (
                            <Link
                                href={normalizedItemPath}
                                onClickCapture={normalizedItemPath ? handleInternalClick(normalizedItemPath) : undefined}
                                className={`nav-link ${currentPath === normalizedItemPath ? 'active' : ''} ${item.badge ? 'd-flex align-items-center' : ''} ${item.disabled ? 'disabled' : ''}`}
                                tabIndex={item.disabled ? -1 : undefined}
                                aria-disabled={item.disabled ? 'true' : undefined}
                            >
                                {item.label}
                                {item.badge && (
                                    <span className={`badge bg-${item.badge.color} ms-auto`}>{item.badge.text}</span>
                                )}
                            </Link>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}