import Card from '@/themes/nifty/components/ui-element/Card';
import { useTranslations } from 'next-intl';

export default function AuctionPlayerCardSkeleton() {
    const ta = useTranslations('auction');
    return (
        <Card className="col-12 col-md-6 col-xl-4 bg-transparent shadow-none border-0">
            <div className="card border rounded-4 h-100 shadow-sm">
                <div className="card-body p-3 d-flex align-items-center gap-3">
                    <div className="position-relative rounded-4 flex-shrink-0">
                        <div
                            className="rounded-4 bg-secondary bg-opacity-25 placeholder-glow"
                            style={{
                                overflow: 'hidden',
                                width: 'clamp(76px, 24vw, 110px)',
                                aspectRatio: '1 / 1',
                            }}
                        >
                            <span className="placeholder" style={{ width: '100%', height: '100%', display: 'block' }} />
                        </div>
                    </div>
                    <div className="w-100 min-w-0 d-flex flex-column gap-2">
                        <div>
                            <h6 className="mb-1 fw-bold text-break placeholder-glow">
                                <span className="placeholder col-6" />
                            </h6>
                            <div className="d-flex align-items-center gap-2 mb-1 placeholder-glow">
                                <small className='text-body-secondary fw-semibold d-block'>{ta('players.empCategory')}</small>
                                <span className="placeholder col-4" />
                            </div>
                            <div className="d-flex align-items-center gap-2 placeholder-glow">
                                <small className='text-body-secondary fw-semibold d-block'>{ta('players.empNumber')}</small>
                                <span className="placeholder col-3" />
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 ">
                        <div className="placeholder-glow">
                            <span className="placeholder" style={{ width: '32px', height: '32px', display: 'block' }} />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
