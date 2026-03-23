import type { ProfilePersonalInfo } from '@/hooks/profile/useUserProfile';

interface PersonalInfoProps {
    data: ProfilePersonalInfo;
}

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

export default function PersonalInfo({ data }: PersonalInfoProps) {
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-male fs-4"></i>
                    </span>
                    Personal Information
                </h5>
                <div className="row g-4">
                    <DetailItem label="Date of Birth" value={data.dateOfBirth} icon="pli-calendar-4" />
                    <DetailItem label="Gender" value={data.gender} icon="pli-male" />
                    <DetailItem label="Marital Status" value={data.maritalStatus} icon="pli-heart-2" />
                    {/* <DetailItem label="Blood Group" value={data.bloodGroup} icon="pli-first-aid" /> */}
                    <DetailItem label="Nationality" value={data.nationality} icon="pli-flag-2" />
                    {/* <div className="col-12">
                        <div className="d-flex align-items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                                <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                                    <i className="pli-speak fs-5"></i>
                                </div>
                            </div>
                            <div>
                                <div className="text-muted small mb-1">Languages</div>
                                <div className="d-flex flex-wrap gap-2">
                                    {data.languages.map((lang, idx) => (
                                        <span key={idx} className="badge bg-light text-dark border">
                                            {lang}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
}
