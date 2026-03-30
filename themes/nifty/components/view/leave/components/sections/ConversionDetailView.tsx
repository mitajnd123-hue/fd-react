'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import type { ConversionViewDetail } from '@/hooks/me-leave/useLeave';

const DEFAULT_AVATAR = '/themes/vexel/assets/images/no-user-male.png';

interface Props {
  data: ConversionViewDetail;
}

export default function ConversionDetailView({ data }: Props) {
  const t = useTranslations();
  const { employee, status, action_taken_by } = data;

  return (
    <div className="p-1">
      {/* Employee header */}
      <div className="d-flex align-items-center mb-4">
        <img
          src={employee.profile_pic || DEFAULT_AVATAR}
          alt={employee.name}
          className="rounded-circle border shadow-sm me-3 flex-shrink-0"
          style={{ width: 55, height: 55, objectFit: 'cover' }}
          onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_AVATAR; }}
        />
        <div>
          <h6 className="mb-0 fw-bold">{employee.name}</h6>
          <small className="text-muted">{employee.job_title}</small>
        </div>
      </div>

      <div className="row g-3 mb-2">
        {/* From Leave Type / Converted To */}
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-minus me-1" />{t('leave.from')}</p>
          <p className="fw-semibold mb-0">{data.from_leave_type}</p>
        </div>
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-arrow-left-right me-1" />{t('leave.convertedTo')}</p>
          <p className="fw-semibold mb-0">{data.to_leave_type}</p>
        </div>

        {/* Leave Used / Leave Credited */}
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-dash-circle me-1" />{t('leave.used')}</p>
          <p className="fw-semibold mb-0">{data.leave_used}</p>
        </div>
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-plus-circle me-1" />{t('leave.credited')}</p>
          <p className="fw-semibold mb-0">{data.leave_credited}</p>
        </div>

        {/* Requested On / Status */}
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-event me-1" />{t('leave.requestedOn')}</p>
          <p className="fw-semibold mb-0">{data.requested_on}</p>
        </div>
        <div className="col-md-6">
          <p className="mb-1 text-muted small"><i className="bi bi-info-circle me-1" />{t('leave.status')}</p>
          <span className={`badge ${status.badge_class}`}>{status.label}</span>
        </div>

        {/* Note */}
        <div className="col-12">
          <p className="mb-1 text-muted small"><i className="bi bi-chat-text me-1" />{t('leave.note')}</p>
          <p className="fw-semibold mb-0">{data.note || 'N/A'}</p>
        </div>
      </div>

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
