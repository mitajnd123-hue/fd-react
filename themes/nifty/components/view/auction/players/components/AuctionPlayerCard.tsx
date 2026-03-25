import Card from '@/themes/nifty/components/ui-element/Card';
import React, { useState } from 'react';

const MEDAL_MAP: Record<string, { className: string; icon: string }> = {
    captain: { className: 'badge bg-warning bg-opacity-25 shadow-md border text-dark fs-4', icon: '👑' },
    platinum: { className: 'badge bg-secondary bg-opacity-25 shadow-md border fs-4', icon: '💎' },
    gold: { className: 'badge bg-warning bg-opacity-25 shadow-md border text-dark fs-4', icon: '🥇' },
    silver: { className: 'badge bg-light bg-opacity-25 shadow-md border text-dark fs-4', icon: '🥈' },
    bronze: { className: 'badge bg-danger bg-opacity-25 shadow-md border fs-4', icon: '🥉' },
    'grade a': { className: 'badge bg-primary bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
    a: { className: 'badge bg-primary bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
    'grade b': { className: 'badge bg-info bg-opacity-25 shadow-md border text-dark fs-4', icon: '⭐' },
    b: { className: 'badge bg-info bg-opacity-25 shadow-md border text-dark fs-4', icon: '⭐' },
    'grade c': { className: 'badge bg-success bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
    c: { className: 'badge bg-success bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
    'grade d': { className: 'badge bg-dark bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
    d: { className: 'badge bg-dark bg-opacity-25 shadow-md border fs-4', icon: '⭐' },
};

const getCategoryMedal = (categoryName: string): React.ReactNode => {
    const medal = MEDAL_MAP[(categoryName || '').toLowerCase().trim()];
    if (!medal) return null;

    return <span className={medal.className}>{medal.icon}</span>;
};

interface AuctionPlayerCardProps {
    name: string;
    empNumber: number | null;
    categoryName: string;
    profilePicture?: string | null;
    basePath: string;
}

const getInitials = (fullName: string): string => {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'NA';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function AuctionPlayerCard({
    name,
    empNumber,
    categoryName,
    profilePicture,
    basePath,
}: AuctionPlayerCardProps) {
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [hasImageError, setHasImageError] = useState(false);
    const imageSrc = (profilePicture || '').trim();
    const shouldShowImage = Boolean(imageSrc) && !hasImageError;
    const initials = getInitials(name);

    return (
        <Card className="col-12 col-md-6 col-xl-4 bg-transparent shadow-none border-0">
            <div className="card border rounded-4 h-100 shadow-sm">
                <div className="card-body p-3 d-flex align-items-center gap-3">
                    <div
                        className="position-relative rounded-4 flex-shrink-0"
                        style={{
                            overflow: 'hidden',
                            width: 'clamp(76px, 24vw, 110px)',
                            aspectRatio: '1 / 1',
                        }}
                    >
                        {shouldShowImage && !isImageLoaded && (
                            <div
                                className="rounded-4 bg-secondary bg-opacity-25 placeholder-glow position-absolute"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    top: 0,
                                    left: 0,
                                    zIndex: 1,
                                }}
                            >
                                <span className="placeholder" style={{ width: '100%', height: '100%', display: 'block' }} />
                            </div>
                        )}
                        {shouldShowImage ? (
                            <img
                                src={imageSrc}
                                alt={name}
                                className="rounded-4 img-fluid"
                                style={{
                                    objectFit: 'cover',
                                    width: '100%',
                                    height: '100%',
                                    opacity: isImageLoaded ? 1 : 0,
                                    transition: 'opacity 0.3s ease-in-out',
                                    display: 'block',
                                }}
                                loading="lazy"
                                onLoad={() => setIsImageLoaded(true)}
                                onError={() => {
                                    setHasImageError(true);
                                    setIsImageLoaded(true);
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center text-uppercase fw-bold text-white"
                                aria-label={`${name} initials`}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    background: 'linear-gradient(135deg, #5c7cfa 0%, #228be6 100%)',
                                    fontSize: 'clamp(1rem, 3.2vw, 1.5rem)',
                                    letterSpacing: '0.04em',
                                }}
                            >
                                {initials}
                            </div>
                        )}
                    </div>
                    <div className="w-100 min-w-0 d-flex flex-column gap-2">
                        <div>
                            <h6 className="mb-1 fw-bold text-break">{name}</h6>
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <small className='text-body-secondary fw-semibold d-block'> Emp Category</small>
                                <small className='fw-bold mb-0 text-body-emphasis'>
                                    {categoryName || '-'}
                                </small>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                                <small className='text-body-secondary fw-semibold d-block'> Emp Number</small>
                                <small className='fw-bold mb-0 text-body-emphasis'>
                                    {empNumber !== null ? empNumber : '-'}
                                </small>
                            </div>
                            {/* <p className="text-muted mb-1">Emp Category: {categoryName || '-'}</p> */}
                            {/* <p className="text-muted mb-0">Emp Number: {empNumber || '-'}</p> */}
                        </div>
                    </div>
                    <div className="flex-shrink-0">
                        {getCategoryMedal(categoryName)}
                    </div>
                </div>
            </div>
        </Card>
    );
}
