import type { ProfileEmployeeData } from '@/hooks/profile/useUserProfile';

interface SkillsProps {
    skills: ProfileEmployeeData['skills'];
}

export default function Skills({ skills }: SkillsProps) {
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-laptop fs-4"></i>
                    </span>
                    Skills
                </h5>
                <div className="d-flex flex-wrap gap-2">
                    {skills.map((skill, idx) => (
                        <span
                            key={idx}
                            className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 fs-6 fw-normal"
                        >
                            {skill}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
