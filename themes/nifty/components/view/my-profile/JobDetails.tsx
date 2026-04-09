
import type { JobDetailsProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';



const DetailItem = ({ label, value, icon, className = "col-md-6", badge = false }: { label: string; value: string | number; icon?: string; className?: string; badge?: boolean }) => (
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
                {badge ? (
                    <div className="badge bg-danger px-2 py-1">{value}</div>
                ) : (
                    <div className="fw-semibold text-break">{value}</div>
                )}
            </div>
        </div>
    </div>
);

export default function JobDetails({ jobData }: JobDetailsProps) {

    const t = useTranslations();

    return (
        <div className="card shadow-sm border-0">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-management fs-4"></i>
                    </span>
                    {t("profile.menu.job.jobDetails.title")}
                </h5>

                <div className="row g-4">
                    <DetailItem label={t("profile.menu.job.jobDetails.employeeNumber")} value={jobData.employeeNumber} icon="pli-male" />
                    <DetailItem label={t("profile.menu.job.jobDetails.dateOfJoining")} value={jobData.dateOfJoining} icon="pli-calendar-4" />
                    <DetailItem label={t("profile.menu.job.jobDetails.jobTitle")} value={jobData.jobTitle} icon="pli-suitcase" />
                    <DetailItem label={t("profile.menu.job.jobDetails.totalExperience")} value={jobData.experience} icon="pli-clock" />
                    <DetailItem label={t("profile.menu.job.jobDetails.employmentType")} value={jobData.employmentType} icon="pli-receipt-4" />
                    <DetailItem label={t("profile.menu.job.jobDetails.inProbation")} value={jobData.inProbation} icon="pli-timer" />
                    <DetailItem label={t("profile.menu.job.jobDetails.noticePeriod")} value={jobData.noticePeriod} icon="pli-bell" />
                    <DetailItem label={t("profile.menu.job.jobDetails.workerType")} value={jobData.workerType} icon="pli-conference" />
                    <DetailItem label={t("profile.menu.job.jobDetails.timeType")} value={jobData.timeType} icon="pli-timer" />
                    <DetailItem label={t("profile.menu.job.jobDetails.contractStatus")} value={jobData.contractStatus} icon="pli-receipt-4" badge={true} />
                    <DetailItem label={t("profile.menu.job.jobDetails.payBand")} value={jobData.payBand} icon="pli-money-bag" />
                    <DetailItem label={t("profile.menu.job.jobDetails.payGrade")} value={jobData.payGrade} icon="pli-star" />
                    <DetailItem label={t("profile.menu.job.jobDetails.workLocation")} value={jobData.workLocation} icon="pli-map-marker" />
                    <div className="col-md-6">
                        <div className="d-flex align-items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                                <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                                    <i className="pli-check fs-5"></i>
                                </div>
                            </div>
                            <div>
                                <div className="text-muted small mb-1">{t("profile.menu.job.jobDetails.probationStatus")}</div>
                                <span className="badge bg-success">{jobData.probationPeriod}</span>
                            </div>
                        </div>
                    </div>
                    <DetailItem label={t("profile.menu.job.jobDetails.confirmationDate")} value={jobData.confirmationDate} icon="pli-calendar-4" />
                </div>
            </div>
        </div>
    );
}
