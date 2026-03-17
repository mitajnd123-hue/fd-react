'use client';

import React from 'react';

import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import Input from '@/themes/nifty/components/ui-element/Input';
import Select from '@/themes/nifty/components/ui-element/Select';
import { useAuctionConfigurationEdit } from '@/hooks/auction/configuration/useAuctionConfigurationEdit';

const STATUS_OPTIONS = ['ACTIVE', 'INACTIVE'] as const;
const CURRENT_STATUS_OPTIONS = ['START', 'STOP', 'CLOSED'] as const;

const AuctionConfigurationEdit: React.FC = () => {
  const { isLoading, isSaving, form, canSubmit, setField, setNumberField, onCancel, onSave, getValidationErrors } = useAuctionConfigurationEdit();

  if (isLoading || !form) {
    return (
      <div className="py-5 d-flex justify-content-center align-items-center">
        <BallSpinLoading />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Edit Configuration"
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: 'Auction Configuration', url: '/auction/config' },
          { label: 'Edit', active: true },
        ]}
      />

      <Card>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Name *</label>
              <Input className="form-control" value={form.name} onChange={(e) => setField('name', e.target.value)} isInvalid={!!getValidationErrors?.name} />
              {getValidationErrors?.name && <div className="text-danger small mt-1">{getValidationErrors.name}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">Year *</label>
              <Input className="form-control" value={form.year} onChange={(e) => setField('year', e.target.value)} isInvalid={!!getValidationErrors?.year} />
              {getValidationErrors?.year && <div className="text-danger small mt-1">{getValidationErrors.year}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">Point Per Team</label>
              <Input className="form-control" value={form.point_per_team ?? ''} onChange={(e) => setNumberField('point_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Min Bid</label>
              <Input className="form-control" value={form.min_bid ?? ''} onChange={(e) => setNumberField('min_bid', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Bid Increase By</label>
              <Input className="form-control" value={form.bid_increase_by ?? ''} onChange={(e) => setNumberField('bid_increase_by', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Max Player Per Team</label>
              <Input className="form-control" value={form.max_player_per_team ?? ''} onChange={(e) => setNumberField('max_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Min Player Per Team</label>
              <Input className="form-control" value={form.min_player_per_team ?? ''} onChange={(e) => setNumberField('min_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Min Female Player Per Team</label>
              <Input className="form-control" value={form.min_female_player_per_team ?? ''} onChange={(e) => setNumberField('min_female_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Min Male Player Per Team</label>
              <Input className="form-control" value={form.min_male_player_per_team ?? ''} onChange={(e) => setNumberField('min_male_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Status *</label>
              <Select className="form-select" value={form.status} onChange={(e) => setField('status', e.target.value)} isInvalid={!!getValidationErrors?.status}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
              {getValidationErrors?.status && <div className="text-danger small mt-1">{getValidationErrors.status}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">Current Status</label>
              <Select className="form-select" value={form.current_status ?? 'START'} onChange={(e) => setField('current_status', e.target.value)}>
                {CURRENT_STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button className="btn btn-outline-secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button className="btn btn-primary" onClick={onSave} disabled={!canSubmit || isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
};

export default AuctionConfigurationEdit;
