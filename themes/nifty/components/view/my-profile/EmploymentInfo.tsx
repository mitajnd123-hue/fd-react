import type { EmploymentInfoProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';



const DetailItem = ({ label, value, icon, className = "col-md-6" }: { label: string; value: string | number; icon?: string; className?: string }) => (
    <div className={className}>
        <div className="d-flex align-items-start gap-3">
            {icon && (
                <div className="flex-shrink-0 mt-1">
                    <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                        <i className={`${icon} fs-5`}></i>
                    </div>
                </div>
            )}
            <div>
                <div className="text-muted small mb-1">{label}</div>
                <div className="fw-semibold text-break">{value}</div>
            </div>
        </div>
    </div>
);

export default function EmploymentInfo({ data }: EmploymentInfoProps) {

    const t = useTranslations();
    
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-suitcase fs-4"></i>
                    </span>
                    {t("profile.menu.profileData.employmentInformation.title")}
                </h5>
                <div className="row g-4">
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.dateOfJoining")} value={data.dateOfJoining} icon="pli-calendar-4" />
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.totalExperience")} value={data.experience} icon="pli-clock" />
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.designation")} value={data.designation} icon="pli-id-card" />
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.employmentType")} value={data.employmentType} icon="pli-receipt-4" />
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.workLocation")} value={data.workLocation} icon="pli-map-marker" />
                    <div className="col-md-6">
                        <div className="d-flex align-items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                                <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                                    <i className="pli-check fs-5"></i>
                                </div>
                            </div>
                            <div>
                                <div className="text-muted small mb-1">{t("profile.menu.profileData.employmentInformation.probationStatus")}</div>
                                <span className="badge bg-success">{data.probationPeriod}</span>
                            </div>
                        </div>
                    </div>
                    <DetailItem label={t("profile.menu.profileData.employmentInformation.confirmationDate")} value={data.confirmationDate} icon="pli-calendar-4" />
                </div>
            </div>
        </div>
    );
}
