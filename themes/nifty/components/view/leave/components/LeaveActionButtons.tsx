'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';

export default function LeaveActionButtons({
  onPartialLeave,
  onRequestLeave,
  onConvertPartialLeave,
  onRequestCompOff,
  onLeavePolicy,
  onWorkFromHome,
}: {
  onPartialLeave: () => void;
  onRequestLeave: () => void;
  onConvertPartialLeave: () => void;
  onRequestCompOff: () => void;
  onLeavePolicy: () => void;
  onWorkFromHome: () => void;
}) {
  const t = useTranslations();

  return (
    <Card className="shadow-sm h-100">
      <div className="card-body d-flex flex-column align-items-start gap-3 p-4">
        <button className="btn btn-primary w-100" onClick={onRequestLeave}>
          <i className="bi bi-calendar-plus me-2" />
          {t('leave.requestLeave')}
        </button>

        <button className="btn btn-link text-start p-0 text-decoration-none" onClick={onPartialLeave}>
          <i className="bi bi-clock me-2" />
          {t('leave.partialLeaveRequest')}
        </button>

        <button type="button" className="btn btn-link text-start p-0 text-decoration-none" onClick={onConvertPartialLeave}>
          <i className="pli-refresh me-2" />
          {t('leave.convertPartialLeave')}
        </button>

        <button type="button" className="btn btn-link text-start p-0 text-decoration-none" onClick={onRequestCompOff}>
          <i className="bi bi-briefcase me-2" />
          {t('leave.requestCompOffCredit')}
        </button>

        <button type="button" className="btn btn-link text-start p-0 text-decoration-none" onClick={onWorkFromHome}>
          <i className="bi bi-house-door me-2" />
          {t('leave.workFromHomeRequest')}
        </button>

        <button type="button" className="btn btn-link text-start p-0 text-decoration-none" onClick={onLeavePolicy}>
          <i className="bi bi-journal-text me-2" />
          {t('leave.policyExplanation')}
        </button>
      </div>
    </Card>
  );
}
