'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCancelLeave } from '@/hooks/me-leave/useLeave';

interface CancelLeaveFormProps {
  leaveId: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function CancelLeaveForm({ leaveId, onSuccess, onClose }: CancelLeaveFormProps) {
  const t = useTranslations();
  const [comment, setComment] = useState('');
  const { mutate: cancelLeave, isPending, error } = useCancelLeave();

  const handleCancel = () => {
    cancelLeave(
      { leave_id: leaveId, comment },
      { onSuccess },
    );
  };

  return (
    <div>
      <p className="text-muted mb-3">{t('leave.confirmCancelLeave')}</p>
      {error && <div className="alert alert-danger py-2 mb-3">{error.message}</div>}
      <div className="mb-4">
        <label className="form-label">
          {t('leave.reasonForCancellation')} <span className="text-muted small">{t('leave.optional')}</span>
        </label>
        <textarea
          className="form-control"
          rows={3}
          placeholder={t('leave.enterReasonForLeave')}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={isPending}
        />
      </div>
      <div className="d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isPending}>
          {t('leave.noKeepIt')}
        </button>
        <button type="button" className="btn btn-danger" onClick={handleCancel} disabled={isPending}>
          {isPending
            ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.cancelling')}</>
            : t('leave.yesCancelLeave')}
        </button>
      </div>
    </div>
  );
}
