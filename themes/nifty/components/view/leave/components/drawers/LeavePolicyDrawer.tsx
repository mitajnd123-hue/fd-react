'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLeavePolicies } from '@/hooks/me-leave/useLeave';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';

export default function LeavePolicyDrawer({ open, onClose, year }: { open: boolean; onClose: () => void; year: number }) {
  const t = useTranslations();
  const { data, isLoading } = useLeavePolicies(year);
  const policies = data?.policies ?? [];
  const [activeId, setActiveId] = useState<number | null>(null);

  useEffect(() => {
    if (open && policies.length > 0 && !activeId) setActiveId(policies[0].id);
    if (!open) setActiveId(null);
  }, [open, policies, activeId]);

  const activePolicy = policies.find((p) => p.id === activeId) ?? policies[0] ?? null;

  return (
    <>
      {open && <div className="offcanvas-backdrop fade show" onClick={onClose} style={{ zIndex: 1040 }} />}
      <div
        className={`offcanvas offcanvas-end${open ? ' show' : ''}`}
        tabIndex={-1}
        style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 760 }}
        aria-label={t('leave.policyExplanation')}
      >
        {/* ── Header ── */}
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">
            <i className="pli-open-book me-2 text-primary fs-5" />
            {t('leave.policyExplanation')}
          </h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>

        {/* ── Body ── */}
        <div className="offcanvas-body d-flex flex-column p-0">
          {isLoading ? (
            <div className="flex-grow-1 d-flex justify-content-center align-items-center py-5">
              <BallSpinLoading />
            </div>
          ) : policies.length === 0 ? (
            <div className="p-4">
              <div className="alert alert-info mb-0">
                <i className="pli-information me-2" />
                {t('leave.noActivePoliciesFound')}
              </div>
            </div>
          ) : (
            <>
              {/* Tab pills */}
              <div className="border-bottom px-4 pt-3 pb-0">
                <ul className="nav nav-pills gap-1" role="tablist">
                  {policies.map((p) => (
                    <li key={p.id} className="nav-item" role="presentation">
                      <button
                        type="button"
                        className={`nav-link px-3 py-2${activePolicy?.id === p.id ? ' active' : ''}`}
                        onClick={() => setActiveId(p.id)}
                      >
                        <i className="pli-newspaper me-2" />
                        {p.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Content */}
              <div
                className="flex-grow-1 overflow-auto p-4"
                dangerouslySetInnerHTML={{ __html: activePolicy?.content ?? '' }}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
