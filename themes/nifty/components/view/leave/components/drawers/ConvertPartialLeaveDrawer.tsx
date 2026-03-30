'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useConversionOptions, useConvertPartialLeave } from '@/hooks/me-leave/useLeave';

export default function ConvertPartialLeaveDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  const [selected, setSelected] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: options = [], isLoading } = useConversionOptions();
  const mutation = useConvertPartialLeave();

  useEffect(() => {
    if (!open) {
      setSelected('');
      setSubmitError('');
      setSuccess(false);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    if (!selected) {
      setSubmitError(t('leave.errorChooseConversionOption'));
      return;
    }

    mutation.mutate(
      { leave_used: Number(selected) },
      {
        onSuccess: () => {
          setSuccess(true);
          setTimeout(onClose, 1000);
        },
        onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.failedToSubmitConversionRequest')),
      }
    );
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={onClose} style={{ zIndex: 1040 }} />}
      <div className={`offcanvas offcanvas-end${open ? ' show' : ''}`} tabIndex={-1} style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 420 }} aria-label={t('leave.convertPartialLeave')}>
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">{t('leave.convertPartialLeave')}</h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>
        <div className="offcanvas-body">
          {success && <div className="alert alert-success py-2">{t('leave.conversionRequestSubmitted')}</div>}
          {submitError && <div className="alert alert-danger py-2">{submitError}</div>}

          {isLoading ? (
            <div className="text-muted">{t('leave.loadingOptions')}</div>
          ) : options.length === 0 ? (
            <div className="alert alert-info">{t('leave.noEnoughPartialLeaveToConvert')}</div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">{t('leave.selectConversionType')}</label>
                <select className="form-select" value={selected} onChange={(e) => setSelected(e.target.value)}>
                  <option value="">{t('leave.chooseLeaveToConvert')}</option>
                  {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="d-flex justify-content-end gap-2 border-top pt-3">
                <button type="button" className="btn btn-light border" onClick={onClose}>{t('leave.cancel')}</button>
                <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                  {mutation.isPending ? t('leave.submitting') : t('leave.submitRequest')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
