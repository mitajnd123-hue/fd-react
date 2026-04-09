'use client';

import React, { useEffect, useState } from 'react';

interface SubCheck {
  label: string;
  detail: string;
  passed: boolean;
}

interface CheckResult {
  label: string;
  required: string;
  current: string | null;
  passed: boolean;
  error?: string;
  subChecks?: SubCheck[];
}

interface SystemCheckResponse {
  allPassed: boolean;
  checks: CheckResult[];
}

function PassIcon({ size = 16 }: { size?: number }) {
  return (
    <div
      className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
      style={{ width: size + 16, height: size + 16, background: '#dcfce7' }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </div>
  );
}

function FailIcon({ size = 16 }: { size?: number }) {
  return (
    <div
      className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
      style={{ width: size + 16, height: size + 16, background: '#fee2e2' }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </div>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function SystemCheck() {
  const [data, setData] = useState<SystemCheckResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

  const runChecks = () => {
    setLoading(true);
    setError(null);
    setData(null);
    setExpandedRows(new Set());
    fetch(`${basePath}/api/system-check`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SystemCheckResponse>;
      })
      .then((result) => {
        setData(result);
        // Auto-expand vhost row if it has subChecks
        const vhostIdx = result.checks.findIndex((c) => c.subChecks && c.subChecks.length > 0);
        if (vhostIdx !== -1) {
          setExpandedRows(new Set([vhostIdx]));
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    runChecks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column align-items-center justify-content-center"
      style={{ background: 'var(--bs-body-bg, #f4f5f7)' }}
    >
      <div className="w-100" style={{ maxWidth: 600 }}>

        {/* Header card */}
        <div className="card shadow-sm mb-4">
          <div className="card-body text-center py-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
              style={{ width: 60, height: 60, background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <h4 className="mb-1 fw-bold">System Requirements Check</h4>
            <p className="text-muted mb-0 small">Verifying your environment meets all prerequisites.</p>
          </div>
        </div>

        {/* Checks card */}
        <div className="card shadow-sm">
          <div className="card-body p-0">

            {loading && (
              <div className="d-flex flex-column align-items-center justify-content-center py-5">
                <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
                  <span className="visually-hidden">Checking…</span>
                </div>
                <p className="text-muted small mb-0">Running checks, please wait…</p>
              </div>
            )}

            {!loading && error && (
              <div className="d-flex flex-column align-items-center justify-content-center py-5 px-4 text-center">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: 48, height: 48, background: '#fee2e2' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <p className="fw-semibold text-danger mb-1">Failed to run checks</p>
                <p className="text-muted small mb-3">{error}</p>
                <button className="btn btn-sm btn-outline-primary" onClick={runChecks}>Retry</button>
              </div>
            )}

            {!loading && data && (
              <ul className="list-group list-group-flush">
                {data.checks.map((check, idx) => {
                  const hasSubChecks = check.subChecks && check.subChecks.length > 0;
                  const isExpanded = expandedRows.has(idx);

                  return (
                    <li
                      key={idx}
                      className="list-group-item p-0"
                      style={{ borderLeft: `4px solid ${check.passed ? '#22c55e' : '#ef4444'}` }}
                    >
                      {/* Main row */}
                      <div className="d-flex align-items-center gap-3 py-3 px-4">
                        {/* Status icon */}
                        <div className="flex-shrink-0">
                          {check.passed ? <PassIcon /> : <FailIcon />}
                        </div>

                        {/* Label + details */}
                        <div className="flex-grow-1 min-w-0">
                          <p className="mb-0 fw-semibold" style={{ fontSize: '0.9rem' }}>{check.label}</p>
                          <p className="mb-0 text-muted" style={{ fontSize: '0.78rem' }}>
                            Required: <span className="fw-medium">{check.required}</span>
                          </p>
                          {check.error && (
                            <p className="mb-0 text-danger" style={{ fontSize: '0.75rem' }}>{check.error}</p>
                          )}
                        </div>

                        {/* Badge */}
                        <div className="flex-shrink-0 d-flex align-items-center gap-2">
                          {check.current ? (
                            <span
                              className={`badge rounded-pill ${check.passed ? 'text-bg-success' : 'text-bg-danger'}`}
                              style={{ fontSize: '0.74rem', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}
                              title={check.current}
                            >
                              {check.current}
                            </span>
                          ) : (
                            <span className="badge rounded-pill text-bg-secondary" style={{ fontSize: '0.74rem' }}>Not found</span>
                          )}

                          {/* Expand toggle — only for rows with subChecks */}
                          {hasSubChecks && (
                            <button
                              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-2 py-1"
                              style={{ fontSize: '0.72rem', lineHeight: 1 }}
                              onClick={() => toggleRow(idx)}
                              title={isExpanded ? 'Hide details' : 'Show vhost details'}
                            >
                              Details <ChevronIcon open={isExpanded} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expandable sub-checks panel */}
                      {hasSubChecks && isExpanded && (
                        <div
                          style={{
                            background: 'var(--bs-tertiary-bg, #f8f9fa)',
                            borderTop: '1px solid var(--bs-border-color, #dee2e6)',
                          }}
                        >
                          <div className="px-4 py-3">
                            <p className="text-muted mb-2" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                              Apache VirtualHost Details
                            </p>
                            <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                              {check.subChecks!.map((sub, sIdx) => (
                                <li key={sIdx} className="d-flex align-items-start gap-2">
                                  <div className="flex-shrink-0 mt-1">
                                    {sub.passed ? (
                                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                      </svg>
                                    ) : (
                                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                      </svg>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <span
                                      className={`fw-semibold ${sub.passed ? 'text-success' : 'text-danger'}`}
                                      style={{ fontSize: '0.8rem' }}
                                    >
                                      {sub.label}
                                    </span>
                                    <p
                                      className="mb-0 text-muted text-break"
                                      style={{ fontSize: '0.74rem', fontFamily: 'monospace', marginTop: '0.1rem' }}
                                    >
                                      {sub.detail}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer summary */}
          {!loading && data && (
            <div className={`card-footer d-flex align-items-center gap-2 ${data.allPassed ? 'text-success bg-success-subtle' : 'text-danger bg-danger-subtle'}`}>
              {data.allPassed ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span className="fw-semibold small">All requirements satisfied. Your environment is ready.</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span className="fw-semibold small">Some requirements are not met. Please resolve the issues above.</span>
                </>
              )}
              <button className="btn btn-sm btn-outline-secondary ms-auto" onClick={runChecks} style={{ fontSize: '0.75rem' }}>
                Re-check
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-muted mt-3" style={{ fontSize: '0.75rem' }}>
          Checks are run server-side and reflect the host machine environment.
        </p>
      </div>
    </div>
  );
}

