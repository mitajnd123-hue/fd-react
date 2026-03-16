import React from 'react';

interface RecordHistoryCardProps {
  createdAt: string;
  modifiedAt: string;
}

const RecordHistoryCard: React.FC<RecordHistoryCardProps> = ({ createdAt, modifiedAt }) => (
  <div className="card-body p-4">
    <h6 className="fw-bold mb-4">Record History</h6>
    <div className="d-flex gap-3 mb-4">
      <div className="bg-success-subtle text-success rounded-circle p-2 h-100">
        <i className="pli-calendar-4 fs-4"></i>
      </div>
      <div>
        <label className="text-muted small d-block">Created At</label>
        <span className="fw-medium">{new Date(createdAt).toLocaleString() || 'N/A'}</span>
      </div>
    </div>
    <div className="d-flex gap-3">
      <div className="bg-warning-subtle text-warning rounded-circle p-2 h-100">
        <i className="pli-repeat-2 fs-4"></i>
      </div>
      <div>
        <label className="text-muted small d-block">Last Modified</label>
        <span className="fw-medium">{new Date(modifiedAt).toLocaleString() || 'N/A'}</span>
      </div>
    </div>
  </div>
);

export default RecordHistoryCard;
