import type { TimelineProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';



export default function Timeline({ timeline }: TimelineProps) {
    const t = useTranslations();
    return (
        <div className="card shadow-sm border-0">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary border-bottom pb-3">
                    <i className="pli-calendar-4 me-2"></i>{t("profile.menu.about.timeline.careerTimeline")}
                </h5>
                <div className="timeline">
                    {timeline.map((item, idx) => (
                        <div key={idx} className="d-flex mb-4 pb-4 border-bottom">
                            <div className="flex-shrink-0 me-4">
                                <div
                                    className={`rounded-circle d-flex align-items-center justify-content-center ${item.type === "promotion"
                                        ? "bg-success"
                                        : item.type === "appraisal"
                                            ? "bg-info"
                                            : item.type === "confirmation"
                                                ? "bg-primary"
                                                : item.type === "anniversary"
                                                    ? "bg-warning"
                                                    : "bg-info"
                                        } text-white`}
                                    style={{ width: "48px", height: "48px" }}
                                >
                                    <i
                                        className={`fs-5 ${item.type === "promotion"
                                            ? "pli-arrow-up"
                                            : item.type === "appraisal"
                                                ? "pli-star"
                                                : item.type === "confirmation"
                                                    ? "pli-check"
                                                    : item.type === "anniversary"
                                                        ? "pli-medal-2"
                                                        : "pli-handshake"
                                            }`}
                                    ></i>
                                </div>
                            </div>
                            <div className="flex-grow-1">
                                <div className="text-muted small mb-1">{item.date}</div>
                                <h6 className="fw-bold mb-1">{item.title}</h6>
                                <p className="text-muted mb-0">{item.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
