import Card from '@/themes/nifty/components/ui-element/Card';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useAuctionPlayerCardLogic } from '@/hooks/auction/players/useAuctionPlayers';

interface AuctionPlayerCardProps {
    name: string;
    empId: string | null;
    categoryName: string;
    profilePicture?: string | null;
}

export default function AuctionPlayerCard({
    name,
    empId,
    categoryName,
    profilePicture,
}: AuctionPlayerCardProps) {
    const ta = useTranslations('auction');
    const {
        imageSrc,
        shouldShowImage,
        initials,
        medalConfig,
        isImageLoaded,
        onImageLoad,
        onImageError,
    } = useAuctionPlayerCardLogic({
        name,
        categoryName,
        profilePicture,
    });

    const renderMedal = (size = 72): React.ReactNode => {
        if (!medalConfig) return null;

        if (medalConfig.imageSrc) {
            return (
                <span className={`${medalConfig.className} opacity-90`}>
                    <img
                        src={medalConfig.imageSrc}
                        alt={medalConfig.imageAlt || 'Medal'}
                        width={size}
                        height={size}
                        style={{ objectFit: 'contain', filter: 'drop-shadow(0 0 2px rgba(0, 0, 0, 0.5))' }}
                    />
                </span>
            );
        }

        return <span className={medalConfig.className}>{medalConfig.icon}</span>;
    };

    return (
        <Card className="col-12 col-md-6 col-xl-4 bg-transparent shadow-none border-0">
            <div className="card border rounded-4 h-100 shadow-sm">
                <div className="card-body p-3 d-flex align-items-start align-items-md-center gap-3">
                    <div
                        className="position-relative rounded-4 flex-shrink-0"
                        style={{
                            // overflow: 'hidden',
                            width: 'clamp(68px, 22vw, 110px)',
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
                                className="rounded-4 img-fluid object-fit-cover w-100 h-100 shadow-sm d-block"
                                loading="lazy"
                                onLoad={onImageLoad}
                                onError={onImageError}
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
                        <div className='pe-0 pe-md-5'>
                            <div className="d-none d-md-block">
                                <h6 className="mb-1 fw-bold text-break">{name}</h6>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                    <small className='text-body-secondary fw-semibold d-block'>{ta('players.empCategory')}</small>
                                    <small className='fw-bold mb-0 text-body-emphasis'>
                                        {categoryName || '-'}
                                    </small>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <small className='text-body-secondary fw-semibold d-block'>{ta('players.empId')}</small>
                                    <small className='fw-bold mb-0 text-body-emphasis'>
                                        {empId !== null ? empId : '-'}
                                    </small>
                                </div>
                            </div>

                            <div className="d-md-none">
                                <div className="d-flex align-items-center gap-2 mb-1">
                                    <small className='text-body-secondary fw-semibold d-block'>{ta('players.empId')}</small>
                                    <small className='fw-bold mb-0 text-body-emphasis'>
                                        {empId !== null ? empId : '-'}
                                    </small>
                                </div>
                                <div className="mb-1">
                                    <small className='text-body-secondary fw-semibold d-block'>{ta('players.empCategory')}</small>
                                    <small className='fw-bold mb-1 text-body-emphasis d-block lh-sm'>
                                        {categoryName || '-'}
                                    </small>
                                </div>
                                <h6 className="mb-0 fw-bold lh-sm" style={{ wordBreak: 'break-word' }}>{name}</h6>
                            </div>
                        </div>
                    </div>
                    <div className="d-none d-md-block flex-shrink-0 position-absolute top-0 end-0">
                        {renderMedal(82)}
                    </div>
                    <div className="d-md-none flex-shrink-0 position-absolute top-0 end-0">
                        {renderMedal(54)}
                    </div>
                </div>
            </div>
        </Card>
    );
}
