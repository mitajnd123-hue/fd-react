import type { TabNavigationProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';



export default function TabNavigation({
    activeMainTab,
    activeSubTab,
    setActiveMainTab,
    setActiveSubTab,
}: TabNavigationProps) {

    const t = useTranslations();
    
    return (
        <>
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-body p-0">
                    <ul className="nav nav-tabs border-0" role="tablist">
                        <li className="nav-item">
                            <button
                                className={`nav-link px-5 py-3 fw-semibold border-0 ${activeMainTab === "about"
                                    ? "active text-primary border-bottom border-primary border-3"
                                    : "text-muted"
                                    }`}
                                onClick={() => {
                                    setActiveMainTab("about");
                                    setActiveSubTab("summary");
                                }}
                            >
                                <i className="pli-information me-2"></i>{t("profile.menu.about.title")}
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link px-5 py-3 fw-semibold border-0 ${activeMainTab === "profile"
                                    ? "active text-primary border-bottom border-primary border-3"
                                    : "text-muted"
                                    }`}
                                onClick={() => setActiveMainTab("profile")}
                            >
                                <i className="pli-male me-2"></i>{t("profile.menu.profileData.title")}
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link px-5 py-3 fw-semibold border-0 ${activeMainTab === "job"
                                    ? "active text-primary border-bottom border-primary border-3"
                                    : "text-muted"
                                    }`}
                                onClick={() => {
                                    setActiveMainTab("job");
                                    setActiveSubTab("jobDetails");
                                }}
                            >
                                <i className="pli-management me-2"></i>{t("profile.menu.job.title")}
                            </button>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Sub Navigation Tabs - Only for About Tab */}
            {activeMainTab === "about" && (
                <ul className="nav nav-pills mb-4 gap-2" role="tablist">
                    <li className="nav-item">
                        <button
                            className={`nav-link px-4 py-2 rounded-pill ${activeSubTab === "summary" ? "active bg-primary" : "bg-light text-dark"
                                }`}
                            onClick={() => setActiveSubTab("summary")}
                        >
                            <i className="pli-file-text me-2"></i>{t("profile.menu.about.summary")}
                        </button>
                    </li>
                    <li className="nav-item">
                        <button
                            className={`nav-link px-4 py-2 rounded-pill ${activeSubTab === "timeline" ? "active bg-primary" : "bg-light text-dark"
                                }`}
                            onClick={() => setActiveSubTab("timeline")}
                        >
                            <i className="pli-calendar-4 me-2"></i>{t("profile.menu.about.timeline.title")}
                        </button>
                    </li>
                </ul>
            )}
            {activeMainTab === "job" && (
                <ul className="nav nav-pills mb-4 gap-2" role="tablist">
                    <li className="nav-item">
                        <button
                            className={`nav-link px-4 py-2 rounded-pill ${activeSubTab === "jobDetails" ? "active bg-primary" : "bg-light text-dark"
                                }`}
                            onClick={() => setActiveSubTab("jobDetails")}
                        >
                            <i className="pli-management me-2"></i>{t("profile.menu.job.jobDetails.title")}
                        </button>
                    </li>
                    <li className="nav-item">
                        <button
                            className={`nav-link px-4 py-2 rounded-pill ${activeSubTab === "previousJobExperience" ? "active bg-primary" : "bg-light text-dark"
                                }`}
                            onClick={() => setActiveSubTab("previousJobExperience")}
                        >
                            <i className="pli-calendar-4 me-2"></i>{t("profile.menu.job.previousJobExperience.title")}
                        </button>
                    </li>
                </ul>
            )}
        </>
    );
}
