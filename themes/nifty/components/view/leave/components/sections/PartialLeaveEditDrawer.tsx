'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useUpdatePartialDay, type UpdatePartialDayPayload } from '@/hooks/me-leave/useLeaveRequest';
import type { LeaveViewDetail } from '@/hooks/me-leave/useLeave';

// duration_type constants from OhrmLeave (PHP)
const DT_LATE        = 4; // 'late'
const DT_EARLY       = 5; // 'early'
const DT_INTERVENING = 6; // 'intervening'

function dtToPartialType(dt: number | undefined): 'late' | 'early' | 'intervening' {
  if (dt === DT_EARLY) return 'early';
  if (dt === DT_INTERVENING) return 'intervening';
  return 'late'; // default / DT_LATE
}

interface Props {
  leaveId: number;
  initialData: LeaveViewDetail;
  onSuccess: () => void;
  onClose: () => void;
}

export default function PartialLeaveEditDrawer({ leaveId, initialData, onSuccess, onClose }: Props) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];

  const firstDetail = initialData.leave.details[0];
  const initPartialType = dtToPartialType(firstDetail?.duration_type);
  const initMinutes      = firstDetail ? Math.round(firstDetail.length_hours * 60) : 60;
  const initStartTime    = firstDetail?.start_time ?? '';

  const [fromDate,    setFromDate]    = useState(initialData.leave.from_date ?? '');
  const [partialType, setPartialType] = useState<'late' | 'early' | 'intervening'>(initPartialType);
  const [minutes,     setMinutes]     = useState<number>(initMinutes);
  const [startTime,   setStartTime]   = useState(initStartTime ?? '');
  const [comment,     setComment]     = useState(initialData.leave.leave_reason ?? '');
  const [submitError, setSubmitError] = useState('');
  const [success,     setSuccess]     = useState(false);

  const mutation = useUpdatePartialDay();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    const payload: UpdatePartialDayPayload = {
      leave_id: leaveId,
      from_date: fromDate,
      partial_type: partialType,
      comment,
      ...(partialType === 'late'         && { late_minutes: minutes }),
      ...(partialType === 'early'        && { early_minutes: minutes }),
      ...(partialType === 'intervening'  && { intervening_minutes: minutes, intervening_start_time: startTime }),
    };

    mutation.mutate(payload, {
      onSuccess: () => {
        setSuccess(true);
        setTimeout(onSuccess, 1200);
      },
      onError: (err) => setSubmitError(err instanceof Error ? err.message : t('leave.submissionFailed')),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {success && (
        <div className="alert alert-success py-2 mb-3">
          <i className="pli-check-circle me-1" />{t('leave.updateSuccess')}
        </div>
      )}
      {submitError && (
        <div className="alert alert-danger py-2 mb-3">
          <i className="pli-exclamation-triangle me-1" />{submitError}
        </div>
      )}

      {/* Date */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          <i className="pli-calendar me-1" />{t('leave.date')}
        </label>
        <input
          type="date"
          className="form-control"
          value={fromDate}
          min={today}
          required
          onClick={(e) => (e.target as HTMLInputElement).showPicker()}
          onChange={(e) => setFromDate(e.target.value)}
        />
      </div>

      {/* Partial type */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          <i className="pli-clock me-1" />{t('leave.selectOption')}
        </label>

        {/* Late Arrival */}
        <div className="form-check">
          <input className="form-check-input" type="radio" id="ple-late" name="partialType"
            value="late" checked={partialType === 'late'} onChange={() => setPartialType('late')} />
          <label className="form-check-label" htmlFor="ple-late">{t('leave.lateArrival')}</label>
        </div>
        {partialType === 'late' && (
          <div className="ms-4 mt-2 border-start ps-3">
            <label className="form-label small text-muted mb-1">{t('leave.willComeLateBy')}</label>
            <div className="d-flex align-items-center gap-2">
              <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                <option value={30}>30</option>
                <option value={60}>60</option>
              </select>
              <span className="small text-muted">{t('leave.min')}</span>
            </div>
          </div>
        )}

        {/* Intervening */}
        <div className="form-check mt-3">
          <input className="form-check-input" type="radio" id="ple-intervening" name="partialType"
            value="intervening" checked={partialType === 'intervening'} onChange={() => setPartialType('intervening')} />
          <label className="form-check-label" htmlFor="ple-intervening">{t('leave.interveningTimeOff')}</label>
        </div>
        {partialType === 'intervening' && (
          <div className="ms-4 mt-2 border-start ps-3">
            <label className="form-label small text-muted mb-1">{t('leave.willLeaveAt')}</label>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <input type="time" className="form-control w-auto" value={startTime}
                onChange={(e) => setStartTime(e.target.value)} />
              <span className="small text-muted">{t('leave.for')}</span>
              <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                <option value={30}>30</option>
                <option value={60}>60</option>
              </select>
              <span className="small text-muted">{t('leave.min')}</span>
            </div>
          </div>
        )}

        {/* Early Leave */}
        <div className="form-check mt-3">
          <input className="form-check-input" type="radio" id="ple-early" name="partialType"
            value="early" checked={partialType === 'early'} onChange={() => setPartialType('early')} />
          <label className="form-check-label" htmlFor="ple-early">{t('leave.leavingEarly')}</label>
        </div>
        {partialType === 'early' && (
          <div className="ms-4 mt-2 border-start ps-3">
            <label className="form-label small text-muted mb-1">{t('leave.willLeaveEarlyBy')}</label>
            <div className="d-flex align-items-center gap-2">
              <select className="form-select w-auto" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                <option value={30}>30</option>
                <option value={60}>60</option>
              </select>
              <span className="small text-muted">{t('leave.min')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Comment */}
      <div className="mb-4">
        <label htmlFor="ple-comment" className="form-label fw-semibold">
          <i className="pli-comment me-1" />{t('leave.leaveReason')}
        </label>
        <textarea
          id="ple-comment"
          className="form-control"
          rows={3}
          placeholder={t('leave.enterReasonForLeave')}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary flex-fill" disabled={mutation.isPending}>
          {mutation.isPending
            ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.submitting')}</>
            : <><i className="pli-paper-plane me-1" />{t('leave.updateRequest')}</>}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={mutation.isPending}>
          {t('leave.cancel')}
        </button>
      </div>
    </form>
  );
}
