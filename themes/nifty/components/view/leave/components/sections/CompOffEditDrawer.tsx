'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useUpdateCompOff, type CompOffRow, type UpdateCompOffPayload } from '@/hooks/me-leave/useLeave';

interface Props {
  open: boolean;
  row: CompOffRow & { id: number };
  onClose: () => void;
  onSuccess: () => void;
}

export default function CompOffEditDrawer({ open, row, onClose, onSuccess }: Props) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];

  // Initialize directly from row — parent mounts/unmounts this component,
  // so state is always fresh when the drawer opens for a new row.
  const [fromDate, setFromDate] = useState(row.from_date_raw ?? today);
  const [toDate, setToDate] = useState(row.to_date_raw ?? today);
  const [halfDay, setHalfDay] = useState(!!row.half_day);
  const [session, setSession] = useState<1 | 2>((row.session as 1 | 2) ?? 1);
  const [fromSession, setFromSession] = useState<1 | 2>((row.from_session as 1 | 2) ?? 1);
  const [toSession, setToSession] = useState<1 | 2>((row.to_session as 1 | 2) ?? 2);
  const [note, setNote] = useState(row.reason ?? '');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useUpdateCompOff();

  const isSingleDay = fromDate && toDate && fromDate === toDate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    if (!fromDate || !toDate) return setSubmitError(t('leave.errorSelectFromToDates'));
    if (fromDate > toDate) return setSubmitError(t('leave.errorFromDateAfterToDate'));
    if (!note.trim()) return setSubmitError(t('leave.errorReasonRequired'));

    const meta = row.action_meta;
    if (!meta) return;

    const payload: UpdateCompOffPayload = {
      id: meta.id,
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
        setTimeout(onSuccess, 1000);
      },
      onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.failedToSubmitCompOffRequest')),
    });
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={onClose} style={{ zIndex: 1040 }} />}
      <div
        className={`offcanvas offcanvas-end${open ? ' show' : ''}`}
        tabIndex={-1}
        style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 460 }}
        aria-label={t('leave.editCompOffRequest')}
      >
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">
            <i className="pli-pencil me-2 text-primary" />
            {t('leave.editCompOffRequest')}
          </h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>
        <div className="offcanvas-body">
          {success && <div className="alert alert-success py-2">{t('leave.compOffUpdated')}</div>}
          {submitError && <div className="alert alert-danger py-2">{submitError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label">{t('leave.fromDate')}</label>
                <input type="date" className="form-control" value={fromDate}
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()} onChange={(e) => setFromDate(e.target.value)} max={today} required />
              </div>
              <div className="col-6">
                <label className="form-label">{t('leave.toDate')}</label>
                <input type="date" className="form-control" value={toDate}
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()} onChange={(e) => setToDate(e.target.value)} max={today} required />
              </div>
            </div>

            <div className="form-check mb-3">
              <input id="edit-comp-half-day" type="checkbox" className="form-check-input"
                checked={halfDay} onChange={(e) => setHalfDay(e.target.checked)} />
              <label className="form-check-label" htmlFor="edit-comp-half-day">{t('leave.requestHalfDay')}</label>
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

            <div className="mb-4">
              <label htmlFor="edit-comp-note" className="form-label">{t('leave.reason')}</label>
              <textarea id="edit-comp-note" className="form-control" rows={3}
                value={note} onChange={(e) => setNote(e.target.value)} required />
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending
                  ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.submitting')}</>
                  : <><i className="pli-check-circle me-1" />{t('leave.saveChanges')}</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
