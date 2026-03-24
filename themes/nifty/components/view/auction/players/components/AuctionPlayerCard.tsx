import Card from '@/themes/nifty/components/ui-element/Card';
import Image from 'next/image';
import React from 'react';

// Returns a small Bootstrap-only pill badge with just the medal emoji.
// The full category text is kept in the original <p> below.
const getCategoryMedal = (categoryName: string): React.ReactNode => {
    const name = (categoryName || '').toLowerCase().trim();
    if (name === 'captain')                  return <span className="badge rounded-pill bg-warning text-dark me-1">&#x1F451;</span>;
    if (name === 'platinum')                 return <span className="badge rounded-pill bg-secondary me-1">&#x1F48E;</span>;
    if (name === 'gold')                     return <span className="badge rounded-pill bg-warning text-dark me-1">&#x1F947;</span>;
    if (name === 'silver')                   return <span className="badge rounded-pill bg-light text-dark border me-1">&#x1F948;</span>;
    if (name === 'bronze')                   return <span className="badge rounded-pill bg-danger me-1">&#x1F949;</span>;
    if (name === 'grade a' || name === 'a')  return <span className="badge rounded-pill bg-primary me-1">&#x2B50;</span>;
    if (name === 'grade b' || name === 'b')  return <span className="badge rounded-pill bg-info text-dark me-1">&#x2B50;</span>;
    if (name === 'grade c' || name === 'c')  return <span className="badge rounded-pill bg-success me-1">&#x2B50;</span>;
    if (name === 'grade d' || name === 'd')  return <span className="badge rounded-pill bg-dark me-1">&#x2B50;</span>;
    return null;
};

interface AuctionPlayerCardProps {
    id: number;
    name: string;
    empNumber: number | null;
    categoryName: string;
    profilePicture: string | null;
    basePath: string;
}

export default function AuctionPlayerCard({
    id,
    name,
    empNumber,
    categoryName,
    profilePicture,
    basePath,
}: AuctionPlayerCardProps) {
    return (
        <Card key={id} className="col-12 col-xl-4 bg-transparent shadow-none border-0">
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
                            <p className="text-muted mb-1">
                                {getCategoryMedal(categoryName)}Emp Category: {categoryName || '-'}
                            </p>
                            <p className="text-muted mb-0">Emp Number: {empNumber || '-'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
