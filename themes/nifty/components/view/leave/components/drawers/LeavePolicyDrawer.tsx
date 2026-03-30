'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLeavePolicies } from '@/hooks/me-leave/useLeave';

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
      <div className={`offcanvas offcanvas-end${open ? ' show' : ''}`} tabIndex={-1} style={{ visibility: open ? 'visible' : 'hidden', zIndex: 1045, width: 760 }} aria-label={t('leave.policyExplanation')}>
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title">{t('leave.policyExplanation')}</h5>
          <button type="button" className="btn-close" aria-label={t('leave.close')} onClick={onClose} />
        </div>
        <div className="offcanvas-body">
          {isLoading ? (
            <div className="text-muted">{t('leave.loadingPolicies')}</div>
          ) : policies.length === 0 ? (
            <div className="alert alert-info">{t('leave.noActivePoliciesFound')}</div>
          ) : (
            <>
              <ul className="nav nav-tabs mb-3" role="tablist">
                {policies.map((p) => (
                  <li key={p.id} className="nav-item" role="presentation">
                    <button type="button" className={`nav-link ${activePolicy?.id === p.id ? 'active' : ''}`} onClick={() => setActiveId(p.id)}>
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border rounded p-3 bg-white" style={{ maxHeight: '70vh', overflowY: 'auto' }} dangerouslySetInnerHTML={{ __html: activePolicy?.content ?? '' }} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
