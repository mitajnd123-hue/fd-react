'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import type { PendingLeave, PendingConversion, PendingCompOff } from '@/hooks/me-leave/interface/leaveInterface';
import { formatDate, nextAppUrl, statusBadgeClass } from '@/hooks/me-leave/useLeave';
import LeaveActionButtons from '../LeaveActionButtons';

function PendingLeaveCard({ leave }: { leave: PendingLeave }) {
  const t = useTranslations();
  const isSameDay = leave.from_date === leave.to_date;

  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="card-body">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-sm-6 col-md-3">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-light rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 40, height: 40 }}>
                <i className="pli-calendar text-primary" />
              </div>
              <div>
                <div className="fw-bold">
                  {isSameDay ? formatDate(leave.from_date) : `${formatDate(leave.from_date)} to ${formatDate(leave.to_date)}`}
                </div>
                {leave.is_partial ? (
                  <div className="text-muted small">
                    {t('leave.hoursCount', { count: Math.round(leave.length_hours) })}
                    {leave.duration_type_label && <span className="ms-1">({leave.duration_type_label})</span>}
                    {leave.start_time && leave.end_time && <div>{leave.start_time} – {leave.end_time}</div>}
                  </div>
                ) : (
                  <div className="text-muted small">{t('leave.daysCount', { count: Number.isInteger(leave.length_days) ? leave.length_days : leave.length_days.toFixed(1) })}</div>
                )}
              </div>
            </div>
          </div>

          <div className="col-6 col-md-2">
            <div className="text-muted small">{t('leave.leaveType')}</div>
            <div className="fw-bold">
              {leave.leave_type_name}
              {leave.is_partial && leave.duration_type_label && <div className="small text-muted">({leave.duration_type_label})</div>}
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="text-muted small">{t('leave.requestedOn')}</div>
            <div className="fw-bold">{formatDate(leave.created_at ?? leave.from_date)}</div>
          </div>

          <div className="col-6 col-md-2">
            <div className="text-muted small">{t('leave.status')}</div>
            <span className={statusBadgeClass(leave.status_label)}>{leave.status_label}</span>
          </div>

          <div className="col-6 col-md-2 d-flex justify-content-end">
            <div className="dropdown">
              <button className="btn btn-link text-muted p-0" type="button" data-bs-toggle="dropdown">
                <i className="pli-more fs-5" />
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                <li><a className="dropdown-item" href={nextAppUrl(`/leave/me/index?viewLeaveId=${leave.id}`)}>{t('leave.viewRequest')}</a></li>
                <li><a className="dropdown-item" href={nextAppUrl(`/leave/me/index?editLeaveId=${leave.id}`)}>{t('leave.editLeave')}</a></li>
                <li><hr className="dropdown-divider" /></li>
                <li><a className="dropdown-item text-danger" href={nextAppUrl(`/leave/me/index?cancelLeaveId=${leave.id}`)}>{t('leave.cancelLeave')}</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function PendingConversionCard({ item }: { item: PendingConversion }) {
  const t = useTranslations();
  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="card-body">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-sm-6 col-md-3">
            <div className="text-muted small">{t('leave.requestedOn')}</div>
            <div className="fw-bold">{formatDate(item.requested_date)}</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="text-muted small">{t('leave.convert')}</div>
            <div className="fw-bold">{item.from_leave_type_name} → {item.to_leave_type_name}</div>
          </div>
          <div className="col-6 col-md-2">
            <div className="text-muted small">{t('leave.status')}</div>
            <span className={statusBadgeClass(item.status_label)}>{item.status_label}</span>
          </div>
          <div className="col-6 col-md-2 d-flex justify-content-end">
            <div className="dropdown">
              <button className="btn btn-link text-muted p-0" type="button" data-bs-toggle="dropdown">
                <i className="pli-more fs-5" />
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                <li><a className="dropdown-item" href={nextAppUrl(`/leave/me/index?viewConversionId=${item.id}`)}>{t('leave.view')}</a></li>
                <li><a className="dropdown-item text-danger" href={nextAppUrl(`/leave/me/index?cancelConversionId=${item.id}`)}>{t('leave.cancel')}</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function PendingCompOffCard({ item }: { item: PendingCompOff }) {
  const t = useTranslations();
  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="card-body">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-sm-6 col-md-3">
            <div className="text-muted small">{t('leave.compOffRequest')}</div>
            <div className="fw-bold">
              {item.from_date && item.to_date
                ? item.from_date === item.to_date
                  ? formatDate(item.from_date)
                  : `${formatDate(item.from_date)} – ${formatDate(item.to_date)}`
                : formatDate(item.created_at)}
            </div>
            <div className="text-muted small">{t('leave.daysCount', { count: item.credit_days })}</div>
          </div>
          <div className="col-6 col-md-2">
            <div className="text-muted small">{t('leave.status')}</div>
            <span className={statusBadgeClass(item.status_label)}>{item.status_label}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

type AnyPendingItem = PendingLeave | PendingConversion | PendingCompOff;

export default function PendingRequestsSection({
  pendingLeaves,
  pendingConversions,
  pendingCompOffs,
  pendingCount,
  selectedYear,
  currentYear,
  joinedYear,
  onYearChange,
  onPartialLeave,
  onRequestLeave,
  onConvertPartialLeave,
  onRequestCompOff,
  onLeavePolicy,
  onWorkFromHome,
}: {
  pendingLeaves: PendingLeave[];
  pendingConversions: PendingConversion[];
  pendingCompOffs: PendingCompOff[];
  pendingCount: number;
  selectedYear: number;
  currentYear: number;
  joinedYear: number;
  onYearChange: (y: number) => void;
  onPartialLeave: () => void;
  onRequestLeave: () => void;
  onConvertPartialLeave: () => void;
  onRequestCompOff: () => void;
  onLeavePolicy: () => void;
  onWorkFromHome: () => void;
}) {
  const t = useTranslations();
  const [page, setPage] = useState(0);

  const allPending: AnyPendingItem[] = [...pendingLeaves, ...pendingConversions, ...pendingCompOffs];
  const totalPages = allPending.length;
  const current = allPending[page] ?? null;

  const handleYearChange = (y: number) => {
    setPage(0);
    onYearChange(y);
  };

  const years: number[] = [];
  for (let y = currentYear; y >= joinedYear; y--) years.push(y);

  return (
    <div className="row mb-4">
      <div className="col-12 col-lg-9">
        <div className="mb-3 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2">
          <h5 className="mb-0">{t('leave.pendingRequests')}</h5>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="dropdown">
              <button
                className="btn btn-sm dropdown-toggle d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                style={{ background: 'var(--bs-primary)', color: '#fff', border: 'none', fontWeight: 500, boxShadow: '0 2px 8px rgba(26,86,219,0.25)' }}
                type="button"
                data-bs-toggle="dropdown"
              >
                <i className="pli-calendar" style={{ fontSize: '0.85rem' }} />
                {t('leave.yearRange', { year: selectedYear })}
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm" style={{ maxHeight: 200, overflowY: 'auto', minWidth: 160 }}>
                {years.map((y) => (
                  <li key={y}>
                    <button
                      className={`dropdown-item d-flex justify-content-between align-items-center${y === selectedYear ? ' active' : ''}`}
                      onClick={() => handleYearChange(y)}
                    >
                      <span>{t('leave.yearRange', { year: y })}</span>
                      {y === selectedYear && <i className="pli-check ms-2" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {pendingCount > 0 && <span className="badge bg-warning text-dark">{t('leave.pendingCount', { count: pendingCount })}</span>}
          </div>
        </div>

        {pendingCount === 0 ? (
          <Card className="shadow-sm border-0">
            <div className="card-body text-center text-muted py-5">
              <i className="pli-calendar-clock fs-2 mb-2 d-block" />
              {t('leave.noPendingRequestsFor', { year: selectedYear })}
            </div>
          </Card>
        ) : (
          <>
            {current && (
              <>
                {current.type === 'leave' && <PendingLeaveCard leave={current as PendingLeave} />}
                {current.type === 'conversion' && <PendingConversionCard item={current as PendingConversion} />}
                {current.type === 'comp_off' && <PendingCompOffCard item={current as PendingCompOff} />}
              </>
            )}

            <div className="d-flex justify-content-between align-items-center mt-3">
              <button className="btn btn-sm btn-outline-secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                &laquo; {t('leave.previous')}
              </button>
              <span className="text-muted small">{t('leave.pageOf', { current: page + 1, total: totalPages })}</span>
              <button className="btn btn-sm btn-outline-secondary" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                {t('leave.next')} &raquo;
              </button>
            </div>
          </>
        )}
      </div>

      <div className="col-lg-3 mt-4 mt-lg-0">
        <LeaveActionButtons
          onPartialLeave={onPartialLeave}
          onRequestLeave={onRequestLeave}
          onConvertPartialLeave={onConvertPartialLeave}
          onRequestCompOff={onRequestCompOff}
          onLeavePolicy={onLeavePolicy}
          onWorkFromHome={onWorkFromHome}
        />
      </div>
    </div>
  );
}
