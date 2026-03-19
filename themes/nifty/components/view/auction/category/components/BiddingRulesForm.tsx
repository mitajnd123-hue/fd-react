import React from 'react';
import type { CategoryForm } from '@/hooks/auction/category/useAuctionCategory';
import Input from '@/themes/nifty/components/ui-element/Input';

interface BiddingRulesFormProps {
  form: any;
  setFormField: (field: keyof CategoryForm, value: any) => void;
  disabled?: boolean;
}

const BiddingRulesForm: React.FC<BiddingRulesFormProps> = ({ form, setFormField, disabled }) => (
  <div className="card-body px-4 pb-4">
    <div className="row g-3">
      <div className="col-md-6">
        <div className="p-3 rounded-4 border-start border-info border-4 bg-info bg-opacity-10">
          <label className="form-label fw-bold text-muted extra-small mb-2 text-uppercase">Min Opening Bid</label>
          <div className="d-flex align-items-center">
            <span className="text-primary fw-bold me-2">$</span>
            <Input
              type="number"
              value={form.min_bid}
              onChange={(e) => setFormField('min_bid', e.target.value)}
              disabled={disabled}
            />
          </div>
        </div>
      </div>
      <div className="col-md-6">
        <div className="p-3 rounded-4 border-start border-success border-4 bg-success bg-opacity-10">
          <label className="form-label fw-bold text-muted extra-small mb-2 text-uppercase">Increment Step</label>
          <div className="d-flex align-items-center">
            <span className="text-success fw-bold me-2">+</span>
            <Input
              type="number"
              value={form.increment}
              onChange={(e) => setFormField('increment', e.target.value)}
              disabled={disabled}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default BiddingRulesForm;
