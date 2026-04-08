'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import Input from '@/themes/nifty/components/ui-element/Input';
import Select from '@/themes/nifty/components/ui-element/Select';
import { useAuctionConfigurationEdit } from '@/hooks/auction/configuration/useAuctionConfigurationEdit';
import { useTranslations } from 'next-intl';

const STATUS_OPTIONS = ['ACTIVE', 'INACTIVE'] as const;
const CURRENT_STATUS_OPTIONS = ['START', 'STOP', 'CLOSED'] as const;

const AuctionConfigurationEdit: React.FC = () => {
  const router = useRouter();
  const t = useTranslations();
  const ta = useTranslations('auction');
  const { isGuardChecking, shouldBlockRender, isLoading, isSaving, form, setField, setNumberField, touchField, onCancel, onSave, getValidationErrors, routes } = useAuctionConfigurationEdit();

  const handleSave = async () => {
    const shouldNavigate = await onSave();
    if (shouldNavigate) {
      router.push(routes.list);
    }
  };

  if (isGuardChecking || shouldBlockRender || isLoading || !form) {
    return (
      <div className="py-5 d-flex justify-content-center align-items-center">
        <BallSpinLoading />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={ta('configuration.editTitle')}
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: ta('configuration.title'), url: routes.list },
          { label: ta('configuration.editTitle'), active: true },
        ]}
      />

      <Card className='mt-1'>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">{ta('configuration.nameLabel')} *</label>
              <Input
                className="form-control"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                onBlur={() => touchField('name')}
                isInvalid={!!getValidationErrors?.name}
              />
              {getValidationErrors?.name && <div className="text-danger small mt-1">{getValidationErrors.name}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.pointPerTeam')} *</label>
              <Input
                className="form-control"
                value={form.point_per_team ?? ''}
                onChange={(e) => setNumberField('point_per_team', e.target.value)}
                onBlur={() => touchField('point_per_team')}
                isInvalid={!!getValidationErrors?.point_per_team}
              />
              {getValidationErrors?.point_per_team && <div className="text-danger small mt-1">{getValidationErrors.point_per_team}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.minBid')} *</label>
              <Input
                className="form-control"
                value={form.min_bid ?? ''}
                onChange={(e) => setNumberField('min_bid', e.target.value)}
                onBlur={() => touchField('min_bid')}
                isInvalid={!!getValidationErrors?.min_bid}
              />
              {getValidationErrors?.min_bid && <div className="text-danger small mt-1">{getValidationErrors.min_bid}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.bidIncreaseBy')} *</label>
              <Input
                className="form-control"
                value={form.bid_increase_by ?? ''}
                onChange={(e) => setNumberField('bid_increase_by', e.target.value)}
                onBlur={() => touchField('bid_increase_by')}
                isInvalid={!!getValidationErrors?.bid_increase_by}
              />
              {getValidationErrors?.bid_increase_by && <div className="text-danger small mt-1">{getValidationErrors.bid_increase_by}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.maxPlayerPerTeam')}</label>
              <Input className="form-control" value={form.max_player_per_team ?? ''} onChange={(e) => setNumberField('max_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.minPlayerPerTeam')}</label>
              <Input className="form-control" value={form.min_player_per_team ?? ''} onChange={(e) => setNumberField('min_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.minFemalePlayerPerTeam')}</label>
              <Input className="form-control" value={form.min_female_player_per_team ?? ''} onChange={(e) => setNumberField('min_female_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.minMalePlayerPerTeam')}</label>
              <Input className="form-control" value={form.min_male_player_per_team ?? ''} onChange={(e) => setNumberField('min_male_player_per_team', e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.statusLabel')} *</label>
              <Select
                className="form-select"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                onBlur={() => touchField('status')}
                isInvalid={!!getValidationErrors?.status}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
              {getValidationErrors?.status && <div className="text-danger small mt-1">{getValidationErrors.status}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label">{ta('configuration.currentStatus')}</label>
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
            <Link className="btn btn-outline-secondary" href={routes.list} onClick={onCancel}>
              {t('common.cancel')}
            </Link>
            <Button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? t('common.loading') : ta('configuration.saveChanges')}
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
};

export default AuctionConfigurationEdit;
