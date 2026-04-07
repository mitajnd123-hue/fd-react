import React from 'react';

interface OptInStatusPanelProps {
  status: 'OPT_IN_REQUIRED' | 'OPT_IN_PENDING' | 'APPROVED';
  message?: string;
  loading?: boolean;
  onRequestOptIn?: () => void;
}

export default function OptInStatusPanel({ status, message, loading = false, onRequestOptIn }: OptInStatusPanelProps) {
  if (status === 'APPROVED') {
    return null;
  }

  const isRequired = status === 'OPT_IN_REQUIRED';
  const defaultMessage = isRequired
    ? 'To participate and enjoy benefits such as emergency loans, please send a request to opt-in.'
    : 'Your opt-in request is pending for approval.';

  return (
    <div className="card border-0 shadow-sm bg-light rounded-3">
      <div className="card-body p-4">
        <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
          <div className="d-flex align-items-start gap-3">
            <div
              className={`rounded-circle d-flex align-items-center justify-content-center ${isRequired ? 'bg-warning text-dark' : 'bg-info text-white'}`}
              style={{ width: 44, height: 44 }}
            >
              <i className={`fs-2 text-white ${isRequired ? 'ti-alert' : 'ti-timer'}`}></i>
            </div>
            <div>
              <h5 className="fw-bold mb-1 text-dark">
                {isRequired ? "You're not yet part of the Employee Welfare Fund" : 'EWF Access Pending'}
              </h5>
              <p className="text-muted mb-1">{message || defaultMessage}</p>
              {isRequired && (
                <p className="text-muted mb-2">Click the button to send your OPT-IN request.</p>
              )}
              <span className={`badge ${isRequired ? 'bg-warning text-dark' : 'bg-info text-white'}`}>
                {isRequired ? 'Not Requested' : 'Pending Approval'}
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center">
            {isRequired ? (
              <button
                type="button"
                className="btn btn-primary px-3"
                onClick={onRequestOptIn}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="ti-check me-2"></i>
                    Send OPT-IN Request
                  </>
                )}
              </button>
            ) : (
              <button type="button" className="btn btn-outline-secondary px-3" disabled>
                <i className="ti-timer me-2"></i>
                Request Pending
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
