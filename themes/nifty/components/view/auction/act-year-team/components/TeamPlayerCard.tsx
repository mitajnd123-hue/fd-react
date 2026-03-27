import Card from "@/themes/nifty/components/ui-element/Card";
import Image from 'next/image';

interface TeamPlayerCardProps {
    id: number;
    name: string;
    role: 'CAPTAIN' | 'VICE CAPTAIN' | 'PLAYER';
    points: number;
    activeStatus: string;
    profilePicture: string | null;
    basePath: string;
    formatAmount: (value: number) => string;
}

export default function TeamPlayerCard({
    id,
    name,
    role,
    points,
    activeStatus,
    profilePicture,
    basePath,
    formatAmount,
}: TeamPlayerCardProps) {
    const isActive = activeStatus.trim() === 'active';
    
    return (
        <Card key={id} className="col-12 col-xl-6 bg-transparent shadow-none border-0">
            <div className="card border rounded-4 h-100 shadow-none">
                <div className="card-body p-3 d-flex align-items-center gap-3">
                    <div className="position-relative rounded-4 flex-shrink-0">
                        <Image
                            width={130}
                            height={130}
                            src={profilePicture || `${basePath}/nifty/assets/img/profile-photos/9.png`}
                            alt={name}
                            className="rounded-4 img-fluid"
                            style={{ objectFit: 'cover', width: 'clamp(76px, 24vw, 110px)', aspectRatio: '1 / 1' }}
                        />
                    </div>
                    <div className="w-100 min-w-0 d-flex flex-column gap-2">
                        <div>
                            <h6 className="mb-1 fw-bold text-break">{name}</h6>
                            <span className={`badge text-uppercase ${role === 'CAPTAIN' ? 'text-bg-danger' : role === 'VICE CAPTAIN' ? 'text-bg-warning text-dark' : 'text-bg-secondary'}`}>
                                {role}
                            </span>
                        </div>
                        <div className="d-flex justify-content-between align-items-end gap-2">
                            <div className="text-start">
                                <small className="text-body-secondary fw-semibold d-block">Buy Points</small>
                                <p className="fw-bold mb-0 text-body-emphasis">#{formatAmount(points)}</p>
                            </div>
                            <span className="d-inline-flex align-items-center justify-content-center rounded-circle p-1 lh-1 flex-shrink-0 bg-secondary-subtle">
                                <span className={`d-inline-block rounded-circle p-1 lh-1 ${isActive ? 'bg-success' : 'bg-secondary'}`} />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
