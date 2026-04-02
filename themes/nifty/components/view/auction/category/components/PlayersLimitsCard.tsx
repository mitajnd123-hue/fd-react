import React from 'react';
import type { CategoryForm } from '@/hooks/auction/category/useAuctionCategory';
import Input from '@/themes/nifty/components/ui-element/Input';
import { useTranslations } from 'next-intl';

interface PlayersLimitsCardProps {
  form: any;
  setFormField: (field: keyof CategoryForm, value: any) => void;
  disabled?: boolean;
}

const PlayersLimitsCard: React.FC<PlayersLimitsCardProps> = ({ form, setFormField, disabled }) => {
  const ta = useTranslations('auction');
  return (
  <div className="card-body p-4">
    <h5 className="mb-4 fw-bold text-center">{ta('category.playersLimits')}</h5>
    <div className="row g-0 align-items-center py-3 rounded-4 border-start border-primary border-4 bg-primary bg-opacity-10">
      <div className="col text-center mx-4">
        <small className="d-block extra-small fw-bold mb-1">{ta('category.min')}</small>
        <Input
          type="number"
          className="text-center"
          value={form.min_player}
          onChange={(e) => setFormField('min_player', e.target.value)}
          disabled={disabled}
        />
      </div>
      <div className="col-auto">
        <div className="vr h-100 opacity-25" style={{ minHeight: "50px" }}></div>
      </div>
      <div className="col text-center mx-4">
        <small className="d-block extra-small fw-bold mb-1">{ta('category.max')}</small>
        <Input
          type="number"
          className="text-center"
          placeholder="—"
          value={form.max_player}
          onChange={(e) => setFormField('max_player', e.target.value)}
          disabled={disabled}
        />
      </div>
    </div>
    <div className="mt-3 d-flex align-items-start bg-info bg-opacity-10 p-2 rounded-3">
      <i className="pli-information me-2 text-info fs-5"></i>
      <p className="extra-small text-info-emphasis mb-0">{ta('category.playersLimitsWarning')}</p>
    </div>
  </div>
  );
};

export default PlayersLimitsCard;
