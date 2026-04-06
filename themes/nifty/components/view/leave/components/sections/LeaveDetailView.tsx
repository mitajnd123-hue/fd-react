'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { PROFILE_FALLBACK_IMAGE } from '@/hooks/dashboard/useDashboard';
import type { LeaveViewDetail } from '@/hooks/me-leave/useLeave';

const STATUS_COLOR: Record<string, string> = {
  APPROVED: '#28a745',
  REJECTED: '#dc3545',
  PENDING: '#ffc107',
  CANCELLED: '#dc3545',
};

function ApprovalAvatar({ src, alt, borderColor, extraClass }: { src: string | null; alt: string; borderColor: string; extraClass?: string }) {
  const [imgSrc, setImgSrc] = useState(src || PROFILE_FALLBACK_IMAGE);
  useEffect(() => { setImgSrc(src || PROFILE_FALLBACK_IMAGE); }, [src]);
  const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/$/, '');
  const resolvedSrc = imgSrc.startsWith('/') ? `${backendUrl}${imgSrc}` : imgSrc;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={50}
      height={50}
      className={`rounded-circle shadow-sm mb-1${extraClass ? ` ${extraClass}` : ''}`}
      style={{ objectFit: 'cover', border: `2px solid ${borderColor}` }}
      onError={() => setImgSrc(PROFILE_FALLBACK_IMAGE)}
    />
  );
}

function fmt(d: string | null | undefined): string {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}

export default function LeaveDetailView({ data }: { data: LeaveViewDetail }) {
  const t = useTranslations();
  const { employee, leave, status, approval_chain, latest_comment, latest_comment_by } = data;

  const displayDate =
    leave.from_date === leave.to_date
      ? fmt(leave.from_date)
      : `${fmt(leave.from_date)} – ${fmt(leave.to_date)}`;

  const displayLength = leave.has_partial
    ? t('leave.hoursCount', { count: Math.round(leave.total_hours) })
    : t('leave.daysCount', { count: Number.isInteger(leave.total_days) ? leave.total_days : leave.total_days.toFixed(1) });

  return (
    <div className="p-1">
      <div className="d-flex align-items-center mb-4">
        <ApprovalAvatar
          src={employee.profile_pic}
          alt={employee.name}
          borderColor="#dee2e6"
          extraClass="me-3 flex-shrink-0"
        />
        <div>
          <h6 className="mb-0 fw-bold">{employee.name}</h6>
          <small className="text-muted">{employee.job_title}</small>
          <div className="mt-1"><span className={`badge ${status.badge_class}`}>{status.label}</span></div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-building me-1" />{t('leave.department')}</p>
          <p className="fw-semibold mb-0">{employee.department}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-geo-alt me-1" />{t('leave.location')}</p>
          <p className="fw-semibold mb-0">{employee.location}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-tags me-1" />{t('leave.leaveType')}</p>
          <p className="fw-semibold mb-0">{leave.leave_type}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-event me-1" />{t('leave.requestedOn')}</p>
          <p className="fw-semibold mb-0">{fmt(leave.requested_on)}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-calendar-event me-1" />{t('leave.leaveDates')}</p>
          <p className="fw-semibold mb-0">{displayDate}</p>
        </div>
        <div className="col-md-4">
          <p className="mb-1 text-muted small"><i className="bi bi-clock me-1" />{t('leave.length')}</p>
          <p className="fw-semibold mb-0">{displayLength}</p>
        </div>

        {leave.details.length > 0 && (
          <div className="col-12">
            <p className="mb-1 text-muted small"><i className="bi bi-file-earmark-text me-1" />{t('leave.leaveDetails')}</p>
            <div className="d-flex overflow-auto mt-1 border rounded-3 p-2 bg-light-subtle" style={{ scrollbarWidth: 'thin' }}>
              {leave.details.map((d, i) => (
                <small key={i} className="badge bg-body-tertiary text-dark me-2 flex-shrink-0">
                  {fmt(d.date)} ({d.duration_label})
                </small>
              ))}
            </div>
          </div>
        )}

        <div className="col-12">
          <hr />
          <p className="mb-1 text-muted small"><i className="bi bi-info-circle me-2" />{t('leave.status')}</p>
          {approval_chain.length > 0 ? (
            <div className="d-flex flex-column flex-md-row align-items-center justify-content-start flex-wrap">
              {approval_chain.map((step, idx) => {
                const borderColor = STATUS_COLOR[step.status] ?? '#6c757d';
                const nextColor = STATUS_COLOR[approval_chain[idx + 1]?.status ?? ''] ?? '#6c757d';
                const badgeCls =
                  step.status === 'APPROVED' ? 'bg-success' :
                  step.status === 'REJECTED' ? 'bg-danger' :
                  step.status === 'PENDING' ? 'bg-warning' :
                  step.status === 'CANCELLED' ? 'bg-danger' : 'bg-secondary';
                return (
                  <React.Fragment key={idx}>
                    <div className="d-flex flex-column align-items-center text-center mx-md-3 my-2">
                      <ApprovalAvatar
                        src={step.picture_url}
                        alt={step.name}
                        borderColor={borderColor}
                      />
                      <small className="fw-bold">{step.name}</small>
                      <small className="text-muted">{step.role}</small>
                      <span className={`badge mt-1 ${badgeCls}`}>{step.status}</span>
                      <small className="text-muted mt-1">
                        {step.acted_at
                          ? new Date(step.acted_at).toLocaleDateString('en-IN', {
                              day: '2-digit', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit',
                            })
                          : t('leave.awaitingAction')}
                      </small>
                    </div>
                    {idx < approval_chain.length - 1 && (
                      <div className="d-flex align-items-center justify-content-center my-2 mx-md-2">
                        <i className="bi bi-arrow-down d-md-none fs-4" style={{ color: nextColor }} />
                        <i className="bi bi-arrow-right d-none d-md-inline fs-4" style={{ color: nextColor }} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <span className={`badge ${status.badge_class}`}>{status.label}</span>
          )}
        </div>

        <div className="col-12">
          <hr />
          <p className="mb-1 text-muted small"><i className="bi bi-card-text me-1" />{t('leave.leaveReason')}</p>
          <p className="fw-semibold">{leave.leave_reason || t('leave.notAvailable')}</p>
        </div>

        {latest_comment && (
          <div className="col-12">
            <p className="mb-1 text-muted small"><i className="bi bi-chat-left-text me-1" />{t('leave.note')}</p>
            <p className="fw-semibold mb-0">{latest_comment}</p>
            {latest_comment_by && <small className="text-muted">— {latest_comment_by}</small>}
          </div>
        )}
      </div>
    </div>
  );
}
