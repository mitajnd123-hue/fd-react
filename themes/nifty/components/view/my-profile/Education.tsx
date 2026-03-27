import type { ProfileEducationItem } from '@/hooks/profile/useUserProfile';

interface EducationProps {
    education: ProfileEducationItem[];
}

export default function Education({ education }: EducationProps) {
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-university fs-4"></i>
                    </span>
                    Education
                </h5>
                <div className="row g-4">
                    {education.map((edu, idx) => (
                        <div key={idx} className="col-12">
                            <div className="d-flex align-items-start gap-3">
                                <div className="flex-shrink-0 mt-1">
                                    <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                                        <i className="pli-student-hat fs-5"></i>
                                    </div>
                                </div>
                                <div>
                                    <div className="fw-bold text-dark">{edu.degree}</div>
                                    <div className="text-muted small">{edu.field}</div>
                                    <div className="text-muted small">{edu.institution}</div>
                                    <div className="text-muted small fw-semibold mt-1">
                                        <i className="pli-calendar-4 me-1"></i>Year: {edu.year}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
