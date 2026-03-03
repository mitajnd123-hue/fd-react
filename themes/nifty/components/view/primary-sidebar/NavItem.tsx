"use client";

import React from "react";
import NavSubmenulist from "./NavSubmenulist";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from 'next-intl';
import { locales } from "@/i18n/config";
import { isLegacyPath, LEGACY_CONFIG } from "@/legacy-bridge";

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

interface NavItemProps {
    label: string;
    path?: string;
    icon: string;
    subItems?: SubItem[];
    currentPath: string;
}

export default function NavItem({
    label,
    path,
    icon,
    subItems,
    currentPath,
}: NavItemProps) {
    const router = useRouter();
    const hasSub = subItems && subItems.length > 0;

    const normalizePath = (p?: string) => {
        if (!p) return undefined;
        let normalized = p.replace(/^\.\//, '/');
        if (normalized.endsWith('.html')) {
            normalized = normalized.replace(/\.html$/, '');
        }
        return normalized;
    };

    // Determine if this item or any of its sub-items are active
    const normalizedNavItemPath = normalizePath(path);
    const isPathActive = normalizedNavItemPath === currentPath;
    const isSubActive = subItems?.some(sub => normalizePath(sub.path) === currentPath);
    const isActive = isPathActive || isSubActive;
    // FIX: prevent full reload, use Next navigation
    const isExternal = LEGACY_CONFIG.isFailoverEnabled && !!normalizedNavItemPath && isLegacyPath(normalizedNavItemPath);
    // FIX: prevent full reload, use Next navigation
    const handleInternalClick = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        router.push(href);
    };

    if (hasSub) {
        return (
            <li className="nav-item has-sub">
                {/* FIX: prevent full reload, use Next navigation */}
                <a
                    role="button"
                    className={`mininav-toggle nav-link ${isActive ? 'active' : 'collapsed'}`}
                >
                    <i className={`${icon} fs-5 me-2`} />
                    <span className="nav-label ms-1">{label}</span>
                </a>
                <NavSubmenulist
                    items={subItems}
                    currentPath={currentPath}
                />
            </li>
        );
    }

    return (
        <li className="nav-item">
            {path ? (
                isExternal ? (
                    // FIX: prevent full reload, use Next navigation
                    <Link
                        href={normalizedNavItemPath || '#'}
                        className={`nav-link mininav-toggle ${isPathActive ? 'active' : ''}`}
                    >
                        <i className={`${icon} fs-5 me-2`} />
                        <span className="nav-label mininav-content ms-1">
                            <span data-popper-arrow="" className="arrow" />
                            {label}
                        </span>
                    </Link>
                ) : (
                    // FIX: prevent full reload, use Next navigation
                    <Link
                        href={normalizedNavItemPath || '#'}
                        onClickCapture={normalizedNavItemPath ? handleInternalClick(normalizedNavItemPath) : undefined}
                        className={`nav-link mininav-toggle ${isPathActive ? 'active' : ''}`}
                    >
                        <i className={`${icon} fs-5 me-2`} />
                        <span className="nav-label mininav-content ms-1">
                            <span data-popper-arrow="" className="arrow" />
                            {label}
                        </span>
                    </Link>
                )
            ) : (
                <Link
                    href="#"
                    className={`nav-link mininav-toggle ${isPathActive ? 'active' : ''}`}
                >
                    <i className={`${icon} fs-5 me-2`} />
                    <span className="nav-label mininav-content ms-1">
                        <span data-popper-arrow="" className="arrow" />
                        {label}
                    </span>
                </Link>
            )}
        </li>
    );
}