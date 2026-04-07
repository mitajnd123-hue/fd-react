import React from 'react';
import  { GeneralInfoFormProps } from '@/hooks/auction/category/interface/auctionCategoryInterface';
import Input from '@/themes/nifty/components/ui-element/Input';
import Select from '@/themes/nifty/components/ui-element/Select';
import { useTranslations } from 'next-intl';

const GeneralInfoForm: React.FC<GeneralInfoFormProps> = ({ form, years, auctions, setFormField, touchField, disabled, errors = {} }) => {
  const ta = useTranslations('auction');
  return (
  <div className="card-body px-4 pb-4">
    <div className="row g-3">
      <div className="col-12">
        <label className="form-label fw-bold text-muted extra-small text-uppercase">{ta('category.categoryDisplayName')}</label>
        <Input
          type="text"
          value={form.category_name}
          onChange={(e) => setFormField('category_name', e.target.value)}
          onBlur={() => touchField?.('category_name')}
          disabled={disabled}
          isInvalid={!!errors?.category_name}
        />
        {errors?.category_name && <div className="text-danger small mt-1">{errors.category_name}</div>}
      </div>
      <div className="col-md-7">
        <label className="form-label fw-bold text-muted extra-small text-uppercase">{ta('category.associatedAuction')}</label>
        <Select
          value={form.auction_id}
          onChange={(e) => setFormField('auction_id', e.target.value)}
          onBlur={() => touchField?.('auction_id')}
          disabled={disabled}
          isInvalid={!!errors?.auction_id}
        >
          <option value="">{ta('category.chooseAuction')}</option>
          {auctions.map((a) => (
            <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
          ))}
        </Select>
        {errors?.auction_id && <div className="text-danger small mt-1">{errors.auction_id}</div>}
      </div>
      <div className="col-md-5">
        <label className="form-label fw-bold text-muted extra-small text-uppercase">{ta('category.fiscalYear')}</label>
        <Select
          value={form.year}
          onChange={(e) => setFormField('year', e.target.value)}
          onBlur={() => touchField?.('year')}
          disabled={disabled}
          isInvalid={!!errors?.year}
        >
          <option value="">{ta('category.yearPlaceholder')}</option>
          {years.map((y) => (
            <option key={y.year_code} value={y.year_code}>{y.year}</option>
          ))}
        </Select>
        {errors?.year && <div className="text-danger small mt-1">{errors.year}</div>}
      </div>
    </div>
  </div>
  );
};

export default GeneralInfoForm;
