'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSaveWfhRequest, type WfhRequestPayload } from '@/hooks/me-leave/useLeave';

export default function WfhRequestDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useSaveWfhRequest();

  useEffect(() => {
    if (open && !startDate) {
      setStartDate(today);
      setEndDate(today);
    }
    if (!open) {
      setStartDate('');
      setEndDate('');
      setReason('');
      setSubmitError('');
      setSuccess(false);
    }
  }, [open, today, startDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    if (!startDate || !endDate) return setSubmitError(t('leave.errorSelectFromToDates'));
    if (startDate > endDate) return setSubmitError(t('leave.errorFromDateAfterToDate'));

    const payload: WfhRequestPayload = {
      wfh_start_date: startDate,
      wfh_end_date: endDate,
      reason: reason.trim(),
    };

    mutation.mutate(payload, {
      onSuccess: () => {
        setSuccess(true);
        setTimeout(onClose, 1200);
      },
      onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.failedToSubmitWfhRequest')),
    });
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={onClose} style={{ zIndex: 1040 }} />}
      <div
        className={`offcanvas offcanvas-end${open ? ' show' : ''}`}
        tabIndex={-1}
        style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 420 }}
        aria-label={t('leave.workFromHomeRequest')}
      >
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">
            <i className="pli-home me-2 text-primary" />
            {t('leave.workFromHomeRequest')}
          </h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>

        <div className="offcanvas-body">
          {success && (
            <div className="alert alert-success py-2 mb-3">
              <i className="pli-check-circle me-1" />
              {t('leave.wfhRequestSubmitted')}
            </div>
          )}
          {submitError && (
            <div className="alert alert-danger py-2 mb-3">
              <i className="pli-exclamation-triangle me-1" />
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label fw-semibold">
                  <i className="pli-calendar me-1" />
                  {t('leave.wfhStartDate')}
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  min={today}
                  required
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label fw-semibold">
                  <i className="pli-calendar me-1" />
                  {t('leave.wfhEndDate')}
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  min={startDate || today}
                  required
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="wfh-reason" className="form-label fw-semibold">
                <i className="pli-comment me-1" />
                {t('leave.reason')}
              </label>
              <textarea
                id="wfh-reason"
                className="form-control"
                rows={4}
                placeholder={t('leave.enterWfhReason')}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    {t('leave.submitting')}
                  </>
                ) : (
                  <>
                    <i className="pli-paper-plane me-1" />
                    {t('leave.submitRequest')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
