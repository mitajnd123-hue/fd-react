'use client';

import React from 'react';
import Link from 'next/link';
import { BreadcrumbItem } from '../../context/PageHeaderContext';

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
    if (!items || items.length === 0) return null;

    return (
        <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    const isActive = item.active || isLast;

                    return (
                        <li
                            key={index}
                            className={`breadcrumb-item${isActive ? ' active' : ''}`}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            {item.url && !isLast ? (
                                <Link href={item.url}>
                                    {item.label}
                                </Link>
                            ) : (
                                item.label
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
