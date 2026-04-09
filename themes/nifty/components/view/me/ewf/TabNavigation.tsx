'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

interface EwfTabNavigationProps {
    activeTab: string;
    setActiveTab?: (tab: string) => void;
}

export default function EwfTabNavigation({ activeTab }: EwfTabNavigationProps) {
    const t = useTranslations();

    return (
        <div className="mb-3">
            <div className="card shadow-sm border-0">
                <div className="card-body py-2 px-2">
                    <ul className="nav nav-pills gap-2 flex-wrap" role="tablist">
                        <li className="nav-item">
                            <Link
                                href="/me/ewf"
                                className={`nav-link px-3 px-md-4 py-2 fw-semibold d-flex align-items-center border-0 ${
                                    activeTab === 'dashboard'
                                        ? 'active bg-primary text-white'
                                        : 'bg-light text-dark'
                                }`}
                            >
                                <i className="ti-dashboard me-2"></i>
                                {t('ewf.title')}
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link
                                href="/me/ewf/loan"
                                className={`nav-link px-3 px-md-4 py-2 fw-semibold d-flex align-items-center border-0 ${
                                    activeTab === 'loan'
                                        ? 'active bg-primary text-white'
                                        : 'bg-light text-dark'
                                }`}
                            >
                                <i className="ti-receipt me-2"></i>
                                {t('ewf.my')} {t('ewf.loan')}
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}