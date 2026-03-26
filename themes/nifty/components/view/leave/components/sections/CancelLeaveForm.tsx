'use client';

import { useState } from 'react';
import { useCancelLeave } from '@/hooks/useLeave';

interface CancelLeaveFormProps {
  leaveId: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function CancelLeaveForm({ leaveId, onSuccess, onClose }: CancelLeaveFormProps) {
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
      <p className="text-muted mb-3">Are you sure you want to cancel this leave request? This action cannot be undone.</p>
      {error && <div className="alert alert-danger py-2 mb-3">{error.message}</div>}
      <div className="mb-4">
        <label className="form-label">Reason for cancellation <span className="text-muted small">(optional)</span></label>
        <textarea
          className="form-control"
          rows={3}
          placeholder="Enter reason..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={isPending}
        />
      </div>
      <div className="d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isPending}>
          No, Keep It
        </button>
        <button type="button" className="btn btn-danger" onClick={handleCancel} disabled={isPending}>
          {isPending
            ? <><span className="spinner-border spinner-border-sm me-2" />Cancelling...</>
            : 'Yes, Cancel Leave'}
        </button>
      </div>
    </div>
  );
}
