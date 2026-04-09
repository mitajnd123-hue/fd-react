'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSaveCompOffRequest, type CompOffRequestPayload } from '@/hooks/me-leave/useLeave';

export default function CompOffRequestDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [halfDay, setHalfDay] = useState(false);
  const [session, setSession] = useState<1 | 2>(1);
  const [fromSession, setFromSession] = useState<1 | 2>(1);
  const [toSession, setToSession] = useState<1 | 2>(2);
  const [note, setNote] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useSaveCompOffRequest();

  useEffect(() => {
    if (open && !fromDate) {
      setFromDate(today);
      setToDate(today);
    }
    if (!open) {
      setFromDate('');
      setToDate('');
      setHalfDay(false);
      setSession(1);
      setFromSession(1);
      setToSession(2);
      setNote('');
      setSubmitError('');
      setSuccess(false);
    }
  }, [open, today, fromDate]);

  const isSingleDay = fromDate && toDate && fromDate === toDate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    if (!fromDate || !toDate) return setSubmitError(t('leave.errorSelectFromToDates'));
    if (fromDate > toDate) return setSubmitError(t('leave.errorFromDateAfterToDate'));
    if (!note.trim()) return setSubmitError(t('leave.errorReasonRequired'));

    const payload: CompOffRequestPayload = {
      comp_off_date: isSingleDay ? fromDate : `${fromDate} to ${toDate}`,
      note: note.trim(),
    };

    if (halfDay) {
      payload.half_day = 1;
      if (isSingleDay) payload.session = session;
      else {
        payload.from_session = fromSession;
        payload.to_session = toSession;
      }
    }

    mutation.mutate(payload, {
      onSuccess: () => {
        setSuccess(true);
        setTimeout(onClose, 1000);
      },
      onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.failedToSubmitCompOffRequest')),
    });
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={onClose} style={{ zIndex: 1040 }} />}
      <div className={`offcanvas offcanvas-end${open ? ' show' : ''}`} tabIndex={-1} style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 460 }} aria-label={t('leave.requestCompOffCredit')}>
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">{t('leave.requestCompOffCredit')}</h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>
        <div className="offcanvas-body">
          {success && <div className="alert alert-success py-2">{t('leave.compOffRequestSubmitted')}</div>}
          {submitError && <div className="alert alert-danger py-2">{submitError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label">{t('leave.fromDate')}</label>
                <input type="date" className="form-control" value={fromDate} onClick={(e) => (e.target as HTMLInputElement).showPicker()} onChange={(e) => setFromDate(e.target.value)} max={today} required />
              </div>
              <div className="col-6">
                <label className="form-label">{t('leave.toDate')}</label>
                <input type="date" className="form-control" value={toDate} onClick={(e) => (e.target as HTMLInputElement).showPicker()} onChange={(e) => setToDate(e.target.value)} max={today} required />
              </div>
            </div>

            <div className="form-check mb-3">
              <input id="comp-half-day" type="checkbox" className="form-check-input" checked={halfDay} onChange={(e) => setHalfDay(e.target.checked)} />
              <label className="form-check-label" htmlFor="comp-half-day">{t('leave.requestHalfDay')}</label>
            </div>

            {halfDay && isSingleDay && (
              <div className="mb-3">
                <label className="form-label">{t('leave.session')}</label>
                <div className="btn-group w-100">
                  <button type="button" className={`btn btn-outline-primary ${session === 1 ? 'active' : ''}`} onClick={() => setSession(1)}>{t('leave.firstHalf')}</button>
                  <button type="button" className={`btn btn-outline-primary ${session === 2 ? 'active' : ''}`} onClick={() => setSession(2)}>{t('leave.secondHalf')}</button>
                </div>
              </div>
            )}

            {halfDay && !isSingleDay && (
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">{t('leave.fromSession')}</label>
                  <div className="btn-group w-100">
                    <button type="button" className={`btn btn-outline-primary ${fromSession === 1 ? 'active' : ''}`} onClick={() => setFromSession(1)}>{t('leave.firstHalf')}</button>
                    <button type="button" className={`btn btn-outline-primary ${fromSession === 2 ? 'active' : ''}`} onClick={() => setFromSession(2)}>{t('leave.secondHalf')}</button>
                  </div>
                </div>
                <div className="col-6">
                  <label className="form-label">{t('leave.toSession')}</label>
                  <div className="btn-group w-100">
                    <button type="button" className={`btn btn-outline-primary ${toSession === 1 ? 'active' : ''}`} onClick={() => setToSession(1)}>{t('leave.firstHalf')}</button>
                    <button type="button" className={`btn btn-outline-primary ${toSession === 2 ? 'active' : ''}`} onClick={() => setToSession(2)}>{t('leave.secondHalf')}</button>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label">{t('leave.reason')}</label>
              <textarea className="form-control" rows={3} value={note} onChange={(e) => setNote(e.target.value)} required />
            </div>

            <div className="d-flex justify-content-end gap-2 border-top pt-3">
              <button type="button" className="btn btn-light border" onClick={onClose}>{t('leave.cancel')}</button>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? t('leave.submitting') : t('leave.confirm')}</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
