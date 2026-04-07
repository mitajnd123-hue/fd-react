import Card from "@/themes/nifty/components/ui-element/Card";
import Image from 'next/image';
import { TeamPlayerCardProps } from "@/hooks/auction/act-year-team/interface/activityInterface";
import { useTranslations } from 'next-intl';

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
    const ta = useTranslations('auction');
    const roleLabel = role === 'CAPTAIN' ? ta('actYearTeam.captain') : role === 'VICE CAPTAIN' ? ta('actYearTeam.viceCaptain') : ta('actYearTeam.players');

    return (
        <Card key={id} className="col-12 col-xl-6 bg-transparent shadow-none border-0">
            <div className="card border rounded-4 h-100 shadow-none">
                <div className="card-body p-3">
                    <div className="row g-3 align-items-center flex-nowrap">
                        <div className="col-auto">
                            <div className="position-relative rounded-4 flex-shrink-0">
                                <Image
                                    width={130}
                                    height={130}
                                    src={profilePicture || `${basePath}/nifty/assets/img/profile-photos/9.png`}
                                    alt={name}
                                    className="rounded-4 img-fluid"
                                    style={{ objectFit: 'cover', width: 'clamp(64px, 22vw, 110px)', aspectRatio: '1 / 1' }}
                                />
                            </div>
                        </div>

                        <div className="col min-w-0">
                            <div>
                                <h6 className="mb-1 fw-bold text-break">{name}</h6>
                                <span className={`badge text-uppercase ${role === 'CAPTAIN' ? 'text-bg-danger' : role === 'VICE CAPTAIN' ? 'text-bg-warning text-dark' : 'text-bg-secondary'}`}>
                                    {roleLabel}
                                </span>
                            </div>
                            <div className="d-flex justify-content-between align-items-end gap-2 mt-2">
                                <div className="text-start">
                                    <small className="text-body-secondary fw-semibold d-block">{ta('actYearTeam.buyPoints')}</small>
                                    <p className="fw-bold mb-0 text-body-emphasis">#{formatAmount(points)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="col-auto ms-auto">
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
