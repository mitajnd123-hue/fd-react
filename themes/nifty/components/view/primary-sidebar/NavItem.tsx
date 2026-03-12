"use client";

import React from "react";
import NavSubmenulist from "./NavSubmenulist";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isLegacyPath, LEGACY_CONFIG } from "@/legacy-bridge";
import { useUserStore } from "@/stores/useUserStore";
import {
    createInternalClickHandler,
    getLegacyAutoLoginHref,
    getStorageAuthTokens,
    normalizeNavPath,
} from "./navHelpers";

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
    const { user } = useUserStore();
    const hasSub = subItems && subItems.length > 0;

    // Determine if this item or any of its sub-items are active
    const normalizedNavItemPath = normalizeNavPath(path);
    const isPathActive = normalizedNavItemPath === currentPath;
    const isSubActive = subItems?.some(sub => normalizeNavPath(sub.path) === currentPath);
    const isActive = isPathActive || isSubActive;
    // FIX: prevent full reload, use Next navigation
    // const isExternal = LEGACY_CONFIG.isFailoverEnabled && !!normalizedNavItemPath && isLegacyPath(normalizedNavItemPath);
    const isExternal = !!normalizedNavItemPath && isLegacyPath(normalizedNavItemPath);
    const { accessToken, refreshToken } = getStorageAuthTokens();

    // FIX: prevent full reload, use Next navigation
    const handleInternalClick = (href: string) => createInternalClickHandler(href, (url) => router.push(url));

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
                        href={normalizedNavItemPath ? getLegacyAutoLoginHref(normalizedNavItemPath, user, accessToken, refreshToken) : '#'}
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