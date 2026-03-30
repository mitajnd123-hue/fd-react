'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import type { CompOffViewDetail } from '@/hooks/me-leave/useLeave';

const DEFAULT_AVATAR = '/themes/vexel/assets/images/no-user-male.png';

interface Props {
  data: CompOffViewDetail;
}

export default function CompOffDetailView({ data }: Props) {
  const t = useTranslations();
  const { employee, status, action_taken_by } = data;

  const avatarBorderColor =
    status.label === 'APPROVED' ? '#28a745' :
    status.label === 'REJECTED' || status.label === 'CANCELLED' ? '#dc3545' :
    status.label === 'PENDING' ? '#ffc107' : '#6c757d';

  return (
    <div className="p-1">
      {/* Employee header */}
      <div className="d-flex align-items-center mb-4">
        <img
          src={employee.profile_pic || DEFAULT_AVATAR}
          alt={employee.name}
          className="rounded-circle border shadow-sm me-3 flex-shrink-0"
          style={{ width: 55, height: 55, objectFit: 'cover', borderColor: avatarBorderColor + ' !important' }}
          onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_AVATAR; }}
        />
        <div>
          <h6 className="mb-0 fw-bold">{employee.name}</h6>
          <small className="text-muted">{employee.job_title}</small>
        </div>
      </div>

      {/* Department / Location / Request Type */}
      <div className="row g-3 mb-2">
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-building me-1" />{t('leave.department')}</p>
          <p className="fw-semibold mb-0">{employee.department || '—'}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-geo-alt me-1" />{t('leave.location')}</p>
          <p className="fw-semibold mb-0">{employee.location || '—'}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-arrow-repeat me-1" />{t('leave.requestType')}</p>
          <p className="fw-semibold mb-0">{data.request_type}</p>
        </div>

        {/* Requested On / Comp-Off Date(s) / Requested Credit */}
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-event me-1" />{t('leave.requestedOn')}</p>
          <p className="fw-semibold mb-0">{data.requested_on}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-range me-1" />{t('leave.compOffDates')}</p>
          <p className="fw-semibold mb-0">{data.date_range}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-info-circle me-1" />{t('leave.requestedCredit')}</p>
          <p className="fw-semibold mb-0">{data.credit_days}</p>
        </div>
      </div>

      {/* Attendance Verification */}
      <div className="col-12 mb-2">
        <p className="mb-1 text-muted small"><i className="bi bi-patch-check me-1" />{t('leave.attendanceVerification')}</p>
        <div className={`rounded-3 p-2 border ${data.attendance_verified ? 'bg-success-subtle border-success-subtle' : 'bg-danger-subtle border-danger-subtle'}`}>
          <div className="d-flex align-items-center gap-2">
            <i className={`bi ${data.attendance_verified ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`} />
            <span className={`fw-semibold ${data.attendance_verified ? 'text-success' : 'text-danger'}`}>
              {data.attendance_verified ? t('leave.verified') : t('leave.notVerified')}
            </span>
          </div>
          {data.attendance_summary && (
            <small className="text-muted d-block mt-1 ms-4">{data.attendance_summary}</small>
          )}
        </div>
      </div>

      <hr />

      {/* Status */}
      <div className="col-12 mb-3">
        <p className="mb-1 text-muted small"><i className="bi bi-info-circle me-1" />{t('leave.status')}</p>
        <span className={`badge ${status.badge_class}`}>{status.label}</span>
      </div>

      {/* Reason */}
      {data.reason && (
        <div className="col-12 mb-3">
          <p className="mb-1 text-muted small"><i className="bi bi-chat-text me-1" />{t('leave.reason')}</p>
          <p className="fw-semibold mb-0">{data.reason}</p>
        </div>
      )}

      {/* Rejection reason */}
      {data.rejection_reason && (
        <div className="col-12 mb-3">
          <p className="mb-1 text-muted small"><i className="bi bi-x-circle me-1" />{t('leave.rejectionReason')}</p>
          <p className="text-danger mb-0">{data.rejection_reason}</p>
        </div>
      )}

      <hr />

      {/* Action Taken By */}
      <div className="col-12">
        <p className="mb-2 text-muted small"><i className="bi bi-person-check me-1" />{t('leave.actionTakenBy')}</p>
        {action_taken_by ? (
          <div className="d-flex align-items-center gap-3">
            <img
              src={action_taken_by.profile_pic || DEFAULT_AVATAR}
              alt={action_taken_by.name}
              className="rounded-circle shadow-sm flex-shrink-0"
              style={{ width: 45, height: 45, objectFit: 'cover' }}
              onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_AVATAR; }}
            />
            <div>
              <p className="fw-semibold mb-0">{action_taken_by.name}</p>
              <small className="text-muted">{action_taken_by.job_title}</small>
            </div>
          </div>
        ) : (
          <p className="text-muted fst-italic mb-0">{t('leave.awaitingAction')}</p>
        )}
      </div>
    </div>
  );
}
