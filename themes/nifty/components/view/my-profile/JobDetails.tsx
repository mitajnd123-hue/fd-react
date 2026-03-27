
import type { ProfileJobDetails } from '@/hooks/profile/useUserProfile';

interface JobDetailsProps {
    jobData: ProfileJobDetails;
}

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
    return (
        <div className="card shadow-sm border-0">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-management fs-4"></i>
                    </span>
                    Job Details
                </h5>

                <div className="row g-4">
                    <DetailItem label="Employee Number" value={jobData.employeeNumber} icon="pli-male" />
                    <DetailItem label="Date Of Joining" value={jobData.dateOfJoining} icon="pli-calendar-4" />
                    <DetailItem label="Job Title - Primary" value={jobData.jobTitle} icon="pli-suitcase" />
                    <DetailItem label="In Probation?" value={jobData.inProbation} icon="pli-timer" />
                    <DetailItem label="Notice Period" value={jobData.noticePeriod} icon="pli-bell" />
                    <DetailItem label="Worker Type" value={jobData.workerType} icon="pli-conference" />
                    <DetailItem label="Time Type" value={jobData.timeType} icon="pli-timer" />
                    <DetailItem label="Contract Status" value={jobData.contractStatus} icon="pli-receipt-4" badge={true} />
                    <DetailItem label="Pay Band" value={jobData.payBand} icon="pli-money-bag" />
                    <DetailItem label="Pay Grade" value={jobData.payGrade} icon="pli-star" />
                </div>
            </div>
        </div>
    );
}
