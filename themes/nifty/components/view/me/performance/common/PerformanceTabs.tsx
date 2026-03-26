'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

type PerformanceTabKey = 'dashboard' | 'reviews' | 'kpis';

interface PerformanceTabsProps {
    activeTab: PerformanceTabKey;
    className?: string;
}

const TABS: Array<{ key: PerformanceTabKey; labelKey: string; path: string; icon: string }> = [
    { key: 'dashboard', labelKey: 'followBack.me.dashboard', path: '/me/performance/dashboard', icon: 'pli-bar-chart' },
    { key: 'reviews', labelKey: 'followBack.me.myReviews', path: '/me/performance/reviews', icon: 'pli-check' },
    { key: 'kpis', labelKey: 'followBack.me.myKpis', path: '/me/performance/kpis', icon: 'pli-check' },
];

const PerformanceTabs: React.FC<PerformanceTabsProps> = ({ activeTab, className = 'mb-3' }) => {
    const t = useTranslations();

    return (
        <div className={className}>
            <div className="card shadow-sm border-0">
                <div className="card-body py-2 px-2">
                    <ul className="nav nav-pills gap-2 flex-wrap" role="tablist" aria-label="Performance navigation tabs">
                        {TABS.map((tab) => {
                            const isActive = activeTab === tab.key;

                            return (
                                <li className="nav-item" key={tab.key}>
                                    <Link
                                        href={tab.path}
                                        className={[
                                            'nav-link px-3 px-md-4 py-2 fw-semibold d-flex align-items-center',
                                            isActive ? 'active bg-primary text-white' : 'bg-light text-dark'
                                        ].join(' ')}
                                        aria-current={isActive ? 'page' : undefined}
                                    >
                                        <i className={`${tab.icon} me-2`} />
                                        {t(tab.labelKey)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default PerformanceTabs;