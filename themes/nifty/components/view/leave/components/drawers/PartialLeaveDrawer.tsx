'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSavePartialDay, type PartialDayPayload } from '@/hooks/me-leave/useLeave';

export default function PartialLeaveDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState('');
  const [partialType, setPartialType] = useState<'late' | 'early' | 'intervening'>('late');
  const [minutes, setMinutes] = useState(60);
  const [startTime, setStartTime] = useState('');
  const [comment, setComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useSavePartialDay();

  const reset = () => {
    setFromDate('');
    setPartialType('late');
    setMinutes(60);
    setStartTime('');
    setComment('');
    setSubmitError('');
    setSuccess(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    const payload: PartialDayPayload = {
      from_date: fromDate,
      partial_type: partialType,
      comment,
      ...(partialType === 'late' && { late_minutes: minutes }),
      ...(partialType === 'early' && { early_minutes: minutes }),
      ...(partialType === 'intervening' && { intervening_minutes: minutes, intervening_start_time: startTime }),
    };

    mutation.mutate(payload, {
      onSuccess: () => {
        setSuccess(true);
        setTimeout(handleClose, 1200);
      },
      onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.submissionFailed')),
    });
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={handleClose} style={{ zIndex: 1040 }} />}
      <div className={`offcanvas offcanvas-end${open ? ' show' : ''}`} tabIndex={-1} style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 380 }} aria-label={t('leave.partialLeaveRequest')}>
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title"><i className="pli-clock me-2 text-primary" />{t('leave.partialLeaveRequest')}</h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={handleClose} />
        </div>

        <div className="offcanvas-body">
          {success && <div className="alert alert-success py-2 mb-3"><i className="pli-check-circle me-1" />{t('leave.partialLeaveSubmitted')}</div>}
          {submitError && <div className="alert alert-danger py-2 mb-3"><i className="pli-exclamation-triangle me-1" />{submitError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold"><i className="pli-calendar me-1" />{t('leave.date')}</label>
              <input type="date" className="form-control" value={fromDate} min={today} required onClick={(e) => (e.target as HTMLInputElement).showPicker()} onChange={(e) => setFromDate(e.target.value)} />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold"><i className="pli-clock me-1" />{t('leave.selectOption')}</label>

              <div className="form-check">
                <input className="form-check-input" type="radio" id="plo-late" name="partialType" value="late" checked={partialType === 'late'} onChange={() => setPartialType('late')} />
                <label className="form-check-label" htmlFor="plo-late">{t('leave.lateArrival')}</label>
              </div>
              {partialType === 'late' && (
                <div className="ms-4 mt-2 border-start ps-3">
                  <label className="form-label small text-muted mb-1">{t('leave.willComeLateBy')}</label>
                  <div className="d-flex align-items-center gap-2">
                    <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                      <option value={30}>30</option><option value={60}>60</option>
                    </select>
                    <span className="small text-muted">{t('leave.min')}</span>
                  </div>
                </div>
              )}

              <div className="form-check mt-3">
                <input className="form-check-input" type="radio" id="plo-intervening" name="partialType" value="intervening" checked={partialType === 'intervening'} onChange={() => setPartialType('intervening')} />
                <label className="form-check-label" htmlFor="plo-intervening">{t('leave.interveningTimeOff')}</label>
              </div>
              {partialType === 'intervening' && (
                <div className="ms-4 mt-2 border-start ps-3">
                  <label className="form-label small text-muted mb-1">{t('leave.willLeaveAt')}</label>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <input type="time" className="form-control w-auto" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                    <span className="small text-muted">{t('leave.for')}</span>
                    <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                      <option value={30}>30</option><option value={60}>60</option>
                    </select>
                    <span className="small text-muted">{t('leave.min')}</span>
                  </div>
                </div>
              )}

              <div className="form-check mt-3">
                <input className="form-check-input" type="radio" id="plo-early" name="partialType" value="early" checked={partialType === 'early'} onChange={() => setPartialType('early')} />
                <label className="form-check-label" htmlFor="plo-early">{t('leave.leavingEarly')}</label>
              </div>
              {partialType === 'early' && (
                <div className="ms-4 mt-2 border-start ps-3">
                  <label className="form-label small text-muted mb-1">{t('leave.willLeaveEarlyBy')}</label>
                  <div className="d-flex align-items-center gap-2">
                    <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                      <option value={30}>30</option><option value={60}>60</option>
                    </select>
                    <span className="small text-muted">{t('leave.min')}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="pl-comment" className="form-label fw-semibold"><i className="pli-comment me-1" />{t('leave.leaveReason')}</label>
              <textarea id="pl-comment" className="form-control" rows={3} placeholder={t('leave.enterReasonForLeave')} value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.submitting')}</> : <><i className="pli-paper-plane me-1" />{t('leave.submitRequest')}</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
