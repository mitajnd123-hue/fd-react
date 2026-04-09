'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  useBlockedDates, useUpdateLeave,
  daySelectionToPayload, formatDate, toYmd,
  type LeaveType, type LeaveViewDetail, type DaySelection,
} from '@/hooks/me-leave/useLeave';

interface EditLeaveFormProps {
  leaveId: number;
  initialData: LeaveViewDetail;
  leaveTypes: LeaveType[];
  onSuccess: () => void;
  onClose: () => void;
}

export default function EditLeaveForm({ leaveId, initialData, leaveTypes, onSuccess, onClose }: EditLeaveFormProps) {
  const t = useTranslations();
  const { leave } = initialData;

  const [fromDate, setFromDate] = useState(leave.from_date);
  const [toDate, setToDate] = useState(leave.to_date);
  const [leaveTypeId, setLeaveTypeId] = useState<number | null>(leave.leave_type_id);
  const [leaveTypeName, setLeaveTypeName] = useState(leave.leave_type);
  const [durationType, setDurationType] = useState<'full' | 'custom'>('full');
  const [singleDaySelection, setSingleDaySelection] = useState<DaySelection>('full');
  const [rangeStartSelection, setRangeStartSelection] = useState<DaySelection>('full');
  const [rangeEndSelection, setRangeEndSelection] = useState<DaySelection>('full');
  const [leaveReason, setLeaveReason] = useState(leave.leave_reason);

  const { data: blockedDates } = useBlockedDates();
  const blockedDateSet = useMemo(() => new Set((blockedDates ?? []).map((d) => d.date)), [blockedDates]);
  const { mutate: updateLeave, isPending, error } = useUpdateLeave();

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
      rows[0].value = one.value; rows[0].half = one.half;
      return rows;
    }
    const first = daySelectionToPayload(rangeStartSelection);
    const last = daySelectionToPayload(rangeEndSelection);
    rows[0].value = first.value; rows[0].half = first.half;
    rows[rows.length - 1].value = last.value; rows[rows.length - 1].half = last.half;
    return rows;
  }, [fromDate, toDate, blockedDateSet, singleDaySelection, rangeStartSelection, rangeEndSelection]);

  const customDaysCount = useMemo(() => customPerDayData.reduce((s, d) => s + Number(d.value || 0), 0), [customPerDayData]);
  const requestedDays = durationType === 'custom' ? customDaysCount : dayCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveTypeId) return;
    if (!fromDate || !toDate) return;
    if (!leaveReason.trim()) return;
    if (durationType === 'full' && dayCount <= 0) return;

    updateLeave(
      {
        leave_id: leaveId,
        from_date: fromDate,
        to_date: toDate,
        leave_type_id: leaveTypeId,
        leave_reason: leaveReason.trim(),
        duration_type: durationType === 'full' ? 'full_day' : 'custom',
        per_day_data: durationType === 'custom' ? JSON.stringify(customPerDayData) : '[]',
        length_days: requestedDays,
      },
      { onSuccess },
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-danger py-2 mb-3" style={{ whiteSpace: 'pre-line' }}>{error.message}</div>
      )}

      <div className="w-100 border rounded-3 p-3 mb-3">
        <div className="d-flex justify-content-between gap-2 align-items-start">
          <div className="d-flex flex-column flex-grow-1">
            <span className="text-muted small">{t('leave.from')}</span>
            <input type="date" className="form-control form-control-sm fw-bold" value={fromDate} required
              onClick={(e) => (e.target as HTMLInputElement).showPicker()}
              onChange={(e) => { setFromDate(e.target.value); if (!toDate || e.target.value > toDate) setToDate(e.target.value); }} />
          </div>
          <div className="d-flex flex-column flex-grow-1 align-items-end">
            <span className="text-muted small">{t('leave.to')}</span>
            <input type="date" className="form-control form-control-sm fw-bold text-end" value={toDate} min={fromDate} required
              onClick={(e) => (e.target as HTMLInputElement).showPicker()}
              onChange={(e) => setToDate(e.target.value)} />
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
                <button type="button" className="dropdown-item d-flex justify-content-between"
                  onClick={() => { setLeaveTypeId(lt.id); setLeaveTypeName(lt.name); }}>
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
          <button type="button" className={`btn btn-outline-primary${durationType === 'full' ? ' active' : ''}`}
            onClick={() => setDurationType('full')}>{t('leave.fullDay')}</button>
          <button type="button" className={`btn btn-outline-primary${durationType === 'custom' ? ' active' : ''}`}
            onClick={() => setDurationType('custom')}>{t('leave.custom')}</button>
        </div>
      </div>

      {durationType === 'custom' && (
        <div className="mb-3 border rounded-3 p-3 bg-light-subtle">
          {customPerDayData.length === 0 ? (
            <div className="small text-muted">{t('leave.selectValidDateRangeForCustom')}</div>
          ) : customPerDayData.length === 1 ? (
            <>
              <label className="form-label mb-1">{t('leave.onDate', { date: formatDate(customPerDayData[0].date) })}</label>
              <select className="form-select" value={singleDaySelection}
                onChange={(e) => setSingleDaySelection(e.target.value as DaySelection)}>
                <option value="full">{t('leave.fullDay')}</option>
                <option value="first">{t('leave.firstHalf')}</option>
                <option value="second">{t('leave.secondHalf')}</option>
              </select>
            </>
          ) : (
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label mb-1">{t('leave.onDate', { date: formatDate(customPerDayData[0].date) })}</label>
                <select className="form-select" value={rangeStartSelection}
                  onChange={(e) => setRangeStartSelection(e.target.value as DaySelection)}>
                  <option value="full">{t('leave.fullDay')}</option>
                  <option value="first">{t('leave.firstHalf')}</option>
                  <option value="second">{t('leave.secondHalf')}</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label mb-1">
                  {t('leave.onDate', { date: formatDate(customPerDayData[customPerDayData.length - 1].date) })}
                </label>
                <select className="form-select" value={rangeEndSelection}
                  onChange={(e) => setRangeEndSelection(e.target.value as DaySelection)}>
                  <option value="full">{t('leave.fullDay')}</option>
                  <option value="first">{t('leave.firstHalf')}</option>
                  <option value="second">{t('leave.secondHalf')}</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mb-4">
        <label className="form-label">{t('leave.leaveReason')}</label>
        <textarea className="form-control" rows={3} placeholder={t('leave.enterReasonForLeave')}
          value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} required />
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary flex-fill" disabled={isPending}>
          {isPending
            ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.submitting')}</>
            : <><i className="pli-paper-plane me-1" />{t('leave.editLeaveRequest')}</>}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isPending}>
          {t('leave.cancel')}
        </button>
      </div>
    </form>
  );
}
