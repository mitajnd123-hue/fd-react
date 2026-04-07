import React from 'react';
import { useTranslations } from 'next-intl';

interface PrimaryDetailsCardProps {
  category: any;
}

const PrimaryDetailsCard: React.FC<PrimaryDetailsCardProps> = ({ category }) => {
  const ta = useTranslations('auction');
  return (
    <>
    <div className="card-header bg-transparent border-bottom p-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <span className="text-muted small text-uppercase fw-bold ls-1">{ta('category.auctionCategoryLabel')}</span>
          <h3 className="mb-0 fw-bold text-primary">{category.category_name}</h3>
        </div>
        <div className="text-end">
          <span className="text-muted small d-block">{ta('category.academicYear')}</span>
          <span className="badge bg-primary-subtle text-primary fs-6 px-3">{category.year}</span>
        </div>
      </div>
    </div>
    <div className="card-body p-4">
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <label className="text-muted small fw-semibold mb-2 d-block">{ta('category.parentAuction')}</label>
          <div className="p-3 bg-light bg-opacity-50 rounded-3 border-start border-primary border-4">
            <span className="fw-bold fs-5">{category.auction_name || `Auction #${category.auction_id}`}</span>
          </div>
        </div>
        <div className="col-md-6">
          <label className="text-muted small fw-semibold mb-2 d-block">{ta('category.bidIncrements')}</label>
          <div className="p-3 bg-light bg-opacity-50 rounded-3 border-start border-success border-4">
            <span className="text-success fw-bold fs-5">+ ${category.increment}</span>
            <span className="text-muted small ms-2">{ta('category.perBid')}</span>
          </div>
        </div>
      </div>
      <div className="row g-3 text-center">
        {[
          { label: ta('category.minimumBid'), value: `$${category.min_bid}`, icon: 'pli-money-bag', color: 'text-info' },
          { label: ta('category.minimumPlayers'), value: category.min_player, icon: 'pli-user' },
          { label: ta('category.maximumPlayers'), value: category.max_player, icon: 'pli-conference' },
        ].map((item, idx) => (
          <div key={idx} className="col-4">
            <div className="border rounded-4 p-3">
              <i className={`${item.icon} ${item.color || ''} fs-3 mb-2`}></i>
              <div className="small text-muted">{item.label}</div>
              <div className="h5 mb-0 fw-bold">{item.value ?? ta('category.notSet')}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  );
};

export default PrimaryDetailsCard;
