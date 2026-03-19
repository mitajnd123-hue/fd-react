import { useTranslations } from 'next-intl';

interface EwfTabNavigationProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export default function EwfTabNavigation({
    activeTab,
    setActiveTab,
}: EwfTabNavigationProps) {
    const t = useTranslations();

    return (
        <div className="card shadow-sm border-0 rounded-3 mb-4">
            <div className="card-body p-0">
                <ul className="nav nav-tabs border-0" role="tablist">
                    <li className="nav-item">
                        <button
                                className={`nav-link px-4 px-lg-5 py-3 fw-semibold border-0 rounded-0 ${
                                activeTab === "dashboard"
                                    ? "active text-primary border-bottom border-primary border-3 bg-transparent"
                                    : "text-body-secondary"
                            }`}
                            onClick={() => setActiveTab("dashboard")}
                        >
                            <i className="ti-dashboard me-2"></i>
                            {t('ewf.title')}
                        </button>
                    </li>
                    <li className="nav-item">
                        <button
                                className={`nav-link px-4 px-lg-5 py-3 fw-semibold border-0 rounded-0 ${
                                activeTab === "loan"
                                    ? "active text-primary border-bottom border-primary border-3 bg-transparent"
                                    : "text-body-secondary"
                            }`}
                            onClick={() => setActiveTab("loan")}
                        >
                            <i className="ti-receipt me-2"></i>
                            {t('ewf.my')} {t('ewf.loan')}
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    );
}
