'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  useBlockedDates,
  useLeaveTypes,
  useSaveLeaveRequest,
  type LeaveType,
  daySelectionToPayload,
  formatDate,
  toYmd,
  type DaySelection,
} from '@/hooks/me-leave/useLeave';

export default function RequestLeaveDrawer({ open, onClose, year }: { open: boolean; onClose: () => void; year: number }) {
  const t = useTranslations();
  const today = new Date().toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [leaveTypeId, setLeaveTypeId] = useState<number | null>(null);
  const [leaveTypeName, setLeaveTypeName] = useState('');
  const [durationType, setDurationType] = useState<'full' | 'custom'>('full');
  const [singleDaySelection, setSingleDaySelection] = useState<DaySelection>('full');
  const [rangeStartSelection, setRangeStartSelection] = useState<DaySelection>('full');
  const [rangeEndSelection, setRangeEndSelection] = useState<DaySelection>('full');
  const [leaveReason, setLeaveReason] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: leaveTypesData } = useLeaveTypes(year);
  const { data: blockedDates } = useBlockedDates(year);
  const mutation = useSaveLeaveRequest();

  const leaveTypes: LeaveType[] = leaveTypesData?.data ?? [];
  const blockedDateSet = useMemo(() => new Set((blockedDates ?? []).map((d) => d.date)), [blockedDates]);

  const dayCount = useMemo(() => {
    if (!fromDate || !toDate) return 0;
    const from = new Date(fromDate);
    const to = new Date(toDate);
    if (from > to) return 0;
    let count = 0;
    const cur = new Date(from);
    while (cur <= to) {
      if (!blockedDateSet.has(toYmd(cur))) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  }, [fromDate, toDate, blockedDateSet]);

  const customPerDayData = useMemo(() => {
    if (!fromDate || !toDate) return [] as Array<{ date: string; value: number; half: 'first' | 'second' | null }>;

    const from = new Date(fromDate);
    const to = new Date(toDate);
    if (from > to) return [];

    const dates: string[] = [];
    const cur = new Date(from);
    while (cur <= to) {
      const ymd = toYmd(cur);
      if (!blockedDateSet.has(ymd)) dates.push(ymd);
      cur.setDate(cur.getDate() + 1);
    }

    if (dates.length === 0) return [];

    const rows = dates.map((d) => ({ date: d, value: 1, half: null as 'first' | 'second' | null }));
    if (dates.length === 1) {
      const one = daySelectionToPayload(singleDaySelection);
      rows[0].value = one.value;
      rows[0].half = one.half;
      return rows;
    }

    const first = daySelectionToPayload(rangeStartSelection);
    const last = daySelectionToPayload(rangeEndSelection);
    rows[0].value = first.value;
    rows[0].half = first.half;
    rows[rows.length - 1].value = last.value;
    rows[rows.length - 1].half = last.half;
    return rows;
  }, [fromDate, toDate, blockedDateSet, singleDaySelection, rangeStartSelection, rangeEndSelection]);

  const customDaysCount = useMemo(() => customPerDayData.reduce((sum, d) => sum + Number(d.value || 0), 0), [customPerDayData]);
  const requestedDays = durationType === 'custom' ? customDaysCount : dayCount;

  useEffect(() => {
    if (!open) return;
    setFromDate((prev) => prev || today);
    setToDate((prev) => prev || today);
  }, [open, today]);

  const reset = () => {
    setFromDate('');
    setToDate('');
    setLeaveTypeId(null);
    setLeaveTypeName('');
    setDurationType('full');
    setSingleDaySelection('full');
    setRangeStartSelection('full');
    setRangeEndSelection('full');
    setLeaveReason('');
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

    if (!leaveTypeId) return setSubmitError(t('leave.errorSelectLeaveType'));
    if (!fromDate || !toDate) return setSubmitError(t('leave.errorSelectFromToDates'));
    if (!leaveReason.trim()) return setSubmitError(t('leave.errorEnterReason'));
    if (durationType === 'full' && dayCount <= 0) return setSubmitError(t('leave.errorNoWorkingDayInRange'));
    if (durationType === 'custom' && customPerDayData.length === 0) return setSubmitError(t('leave.errorNoSelectableDateInRange'));
    if (durationType === 'custom' && customDaysCount <= 0) return setSubmitError(t('leave.errorInvalidCustomDuration'));

    mutation.mutate(
      {
        from_date: fromDate,
        to_date: toDate,
        leave_type_id: leaveTypeId,
        leave_reason: leaveReason.trim(),
        duration_type: durationType === 'full' ? 'full_day' : 'custom',
        per_day_data: durationType === 'custom' ? JSON.stringify(customPerDayData) : '[]',
        length_days: requestedDays,
      },
      {
        onSuccess: () => {
          setSuccess(true);
          setTimeout(handleClose, 1200);
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : t('leave.submissionFailed');
          setSubmitError(message.replace(/<br\s*\/?>/gi, '\n'));
        },
      }
    );
  };

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={handleClose} style={{ zIndex: 1040 }} />}
      <div className={`offcanvas offcanvas-end${open ? ' show' : ''}`} tabIndex={-1} style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 400 }} aria-label={t('leave.requestLeave')}>
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title"><i className="pli-add-calendar me-2 text-primary" />{t('leave.requestLeave')}</h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={handleClose} />
        </div>

        <div className="offcanvas-body">
          {success && <div className="alert alert-success py-2 mb-3"><i className="pli-check-circle me-1" />{t('leave.leaveRequestSubmitted')}</div>}
          {submitError && <div className="alert alert-danger py-2 mb-3" style={{ whiteSpace: 'pre-line' }}><i className="pli-exclamation-triangle me-1" />{submitError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="w-100 border rounded-3 p-3 mb-3">
              <div className="d-flex justify-content-between gap-2 align-items-start">
                <div className="d-flex flex-column flex-grow-1">
                <span className="text-muted small">{t('leave.from')}</span>
                <input
                  type="date"
                  className="form-control form-control-sm fw-bold"
                  value={fromDate}
                  min={today}
                  required
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    if (!toDate || e.target.value > toDate) setToDate(e.target.value);
                  }}
                />
              </div>

                <div className="d-flex flex-column flex-grow-1 align-items-end">
                  <span className="text-muted small">{t('leave.to')}</span>
                  <input
                    type="date"
                    className="form-control form-control-sm fw-bold text-end"
                    value={toDate}
                    min={fromDate}
                    required
                    onClick={(e) => (e.target as HTMLInputElement).showPicker()}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="text-center mt-2">
                <span className="badge text-bg-light border" style={{ fontSize: 12 }}>
                  {t('leave.daysCount', { count: requestedDays })}
                </span>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">{t('leave.selectLeaveTypeToApply')}</label>
              <div className="dropdown w-100">
                <button className="form-select text-start d-flex justify-content-between align-items-center" type="button" data-bs-toggle="dropdown">
                  <span>{leaveTypeName || t('leave.select')}</span>
                </button>
                <ul className="dropdown-menu w-100" style={{ maxHeight: 260, overflowY: 'auto' }}>
                  {leaveTypes.map((lt) => (
                    <li key={lt.id}>
                      <button type="button" className="dropdown-item d-flex justify-content-between" onClick={() => { setLeaveTypeId(lt.id); setLeaveTypeName(lt.name); }}>
                        <span>{lt.name}</span>
                        <small className="text-muted ms-2">{lt.availableText}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">{t('leave.selectDurationType')}</label>
              <div className="btn-group" role="group">
                <button type="button" className={`btn btn-outline-primary${durationType === 'full' ? ' active' : ''}`} onClick={() => setDurationType('full')}>{t('leave.fullDay')}</button>
                <button type="button" className={`btn btn-outline-primary${durationType === 'custom' ? ' active' : ''}`} onClick={() => setDurationType('custom')}>{t('leave.custom')}</button>
              </div>
            </div>

            {durationType === 'custom' && (
              <div className="mb-3 border rounded-3 p-3 bg-light-subtle">
                {customPerDayData.length === 0 ? (
                  <div className="small text-muted">{t('leave.selectValidDateRangeForCustom')}</div>
                ) : customPerDayData.length === 1 ? (
                  <>
                    <label className="form-label mb-1">{t('leave.onDate', { date: formatDate(customPerDayData[0].date) })}</label>
                    <select className="form-select" value={singleDaySelection} onChange={(e) => setSingleDaySelection(e.target.value as DaySelection)}>
                      <option value="full">{t('leave.fullDay')}</option><option value="first">{t('leave.firstHalf')}</option><option value="second">{t('leave.secondHalf')}</option>
                    </select>
                  </>
                ) : (
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label mb-1">{t('leave.onDate', { date: formatDate(customPerDayData[0].date) })}</label>
                      <select className="form-select" value={rangeStartSelection} onChange={(e) => setRangeStartSelection(e.target.value as DaySelection)}>
                        <option value="full">{t('leave.fullDay')}</option><option value="first">{t('leave.firstHalf')}</option><option value="second">{t('leave.secondHalf')}</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mb-1">{t('leave.onDate', { date: formatDate(customPerDayData[customPerDayData.length - 1].date) })}</label>
                      <select className="form-select" value={rangeEndSelection} onChange={(e) => setRangeEndSelection(e.target.value as DaySelection)}>
                        <option value="full">{t('leave.fullDay')}</option><option value="first">{t('leave.firstHalf')}</option><option value="second">{t('leave.secondHalf')}</option>
                      </select>
                    </div>
                  </div>
                )}
                <div className="small text-muted mt-2">{t('leave.requestingDaysOfLeave', { count: requestedDays })}</div>
              </div>
            )}

            <div className="mb-4">
              <label className="form-label">{t('leave.leaveReason')}</label>
              <textarea className="form-control" rows={3} placeholder={t('leave.enterReasonForLeave')} value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} required />
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.submitting')}</> : t('leave.request')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
