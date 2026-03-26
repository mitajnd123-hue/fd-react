"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import {
    createInternalClickHandler,
    getLegacyAutoLoginHref,
    getStorageAuthTokens,
    isNavPathActive,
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

interface NavSubmenulistProps {
    items: SubItem[];
    currentPath: string;
}

export default function NavSubmenulist({ items, currentPath }: NavSubmenulistProps) {
    const router = useRouter();
    const { user } = useUserStore();
    const { accessToken, refreshToken } = getStorageAuthTokens();

    // FIX: prevent full reload, use Next navigation
    const handleInternalClick = (href: string) => createInternalClickHandler(href, (url) => router.push(url));

    return (
        <ul className="mininav-content nav collapse">
            <li data-popper-arrow="" className="arrow" />
            {items.map((item, index) => {
                const normalizedItemPath = normalizeNavPath(item.path);
                const hasNestedSubItems = item.subItems && item.subItems.length > 0;
                const isSubActive = item.subItems?.some(sub => isNavPathActive(sub.path, currentPath));
                const isActive = isNavPathActive(normalizedItemPath, currentPath) || isSubActive;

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
                                href={normalizedItemPath ? getLegacyAutoLoginHref(normalizedItemPath, user, accessToken, refreshToken) : '#'}
                                    className={`nav-link ${isNavPathActive(normalizedItemPath, currentPath) ? 'active' : ''} ${item.badge ? 'd-flex align-items-center' : ''} ${item.disabled ? 'disabled' : ''}`}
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
                                className={`nav-link ${isNavPathActive(normalizedItemPath, currentPath) ? 'active' : ''} ${item.badge ? 'd-flex align-items-center' : ''} ${item.disabled ? 'disabled' : ''}`}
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