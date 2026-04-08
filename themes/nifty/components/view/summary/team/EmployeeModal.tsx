'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { applyTeamEmployeeAvatarFallback, type TeamSummaryEmployee } from './teamSummaryHelpers';
import { useEmployeeModalView } from '@/hooks/summary/useEmployeeModalView';

interface EmployeeModalProps {
  isOpen: boolean;
  employee: TeamSummaryEmployee | null;
  anchorEl: HTMLButtonElement | null;
  onClose: () => void;
}

export default function EmployeeModal({ isOpen, employee, anchorEl, onClose }: EmployeeModalProps) {
  const t = useTranslations();

  const {
    canUseDOM,
    modalRef,
    modalPos,
    fullName,
    avatar,
    title,
    email,
    phone,
    detailRows,
    leave,
    showLeaveBadge,
    onOpenProfile,
  } = useEmployeeModalView({
    isOpen,
    employee,
    anchorEl,
    onClose,
  });

  if (!isOpen || !employee) return null;
  if (!canUseDOM) return null;

  const modalNode = (
    <div
      ref={modalRef}
      className="summary-modalPosition"
      style={{ top: modalPos.top, left: modalPos.left }}
      role="dialog"
      aria-modal="true"
    >
      <div className="summary-modalCard card border-0 shadow-lg">
        <div className="summary-modalHeader px-4 py-3 border-bottom d-flex align-items-center justify-content-between bg-body-tertiary">
          <div className="d-flex align-items-center gap-2">
            <div className="summary-modalIconMd bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center">
              <i className="pli-user fs-5"></i>
            </div>
            <div>
              <h6 className="mb-0 fw-bold text-body fs-6">{t('followBack.my-team.employeeDetails')}</h6>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="summary-modalBtnSm btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center p-0"
                onClick={onOpenProfile}
                aria-label={t('followBack.my-team.openEmployeeProfile')}
                title={t('followBack.my-team.openProfile')}
              >
                <i className="pli-right fs-6 text-body"></i>
              </button>
            <button
              type="button"
              className="summary-modalBtnSm btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center p-0 lh-1"
              onClick={onClose}
            >
              <i className="pli-cross fs-6"></i>
            </button>
          </div>
        </div>

        <div className="p-0">
          <div className="px-4 py-3 d-flex align-items-center gap-3 border-bottom border-light">
            <img
              src={avatar}
              alt={fullName}
              width={48}
              height={48}
              className="rounded-circle border object-fit-cover bg-body-tertiary"
              onError={(event) => applyTeamEmployeeAvatarFallback(event, employee.gender)}
            />
            <div>
              <div className="fw-bold text-body d-flex align-items-center gap-2 flex-wrap">
                {fullName}
                {showLeaveBadge && (
                  <span className="badge bg-dark text-white small">{leave}</span>
                )}
              </div>
              <div className="small text-body-secondary">{title}</div>
            </div>
          </div>

          <div className="px-4 py-3">
            <div className="fw-semibold mb-3 text-body">{t('followBack.my-team.contactDetails')}</div>
            <div className="row mb-3">
              <div className="col-6 d-flex align-items-center mb-2">
                <span className="d-inline-flex align-items-center px-2 py-1 bg-body-tertiary rounded">
                  <i className="pli-mail me-2 text-primary fs-6"></i>
                  <span className="small fw-semibold text-body text-truncate" title={email}>{email}</span>
                </span>
              </div>
              <div className="col-6 d-flex align-items-center mb-2">
                <span className="d-inline-flex align-items-center px-2 py-1 bg-body-tertiary rounded">
                  <i className="pli-phone me-2 text-primary fs-6"></i>
                  <span className="small fw-semibold text-body">{phone}</span>
                </span>
              </div>
            </div>

            {detailRows.map((row, index) => (
              <div className={`row${index < detailRows.length - 1 ? ' mb-2' : ''}`} key={row[0].label}>
                {row.map((item) => (
                  <div className="col-6" key={item.label}>
                    <div>
                      <div className="text-body-secondary small">{item.label}</div>
                      <div className="fw-bold text-body">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
