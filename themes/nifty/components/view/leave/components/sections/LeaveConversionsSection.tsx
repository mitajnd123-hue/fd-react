'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useTranslations } from 'next-intl';
import type { ColDef } from 'ag-grid-community';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useLeaveConversions, useCancelConversion, useRequestViewDetail, type LeaveConversionParams, type LeaveConversionRow } from '@/hooks/me-leave/useLeave';
import { AG_DEFAULT_COL_DEF, LEAVE_STATUS_OPTIONS } from '@/hooks/me-leave/useLeave';
import ConversionDetailView from './ConversionDetailView';

const ACTION_BTN_STYLE = { padding: '0.2rem 0.45rem', lineHeight: 1.15 } as const;

export default function LeaveConversionsSection({ year, onLoadingChange }: { year: number; onLoadingChange?: (loading: boolean) => void }) {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<number[]>([]);

  // Modal state
  type ActionMode = 'view' | 'cancel' | null;
  const [actionMode, setActionMode] = useState<ActionMode>(null);
  const [activeRow, setActiveRow] = useState<(LeaveConversionRow & { id: number }) | null>(null);
  const [cancelError, setCancelError] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const cancelMutation = useCancelConversion();

  // Fetch rich view detail only when view modal is open
  const viewDetailId = actionMode === 'view' && activeRow ? activeRow.action_meta?.id ?? null : null;
  const { data: viewDetail, isLoading: viewDetailLoading } = useRequestViewDetail('conversion', viewDetailId);

  const openAction = useCallback((mode: ActionMode, row: LeaveConversionRow & { id: number }) => {
    setActionMode(mode);
    setActiveRow(row);
    setCancelError('');
    setCancelSuccess(false);
  }, []);

  const closeAction = () => {
    setActionMode(null);
    setActiveRow(null);
    setCancelError('');
    setCancelSuccess(false);
  };

  const params: LeaveConversionParams = {
    draw: 1,
    start: page * pageSize,
    length: pageSize,
    year,
    ...(statusFilter.length > 0 && { status: statusFilter }),
  };

  const { data, isLoading } = useLeaveConversions(params);

  useEffect(() => {
    setPage(0);
  }, [year]);

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  const rows = data?.data ?? [];
  const total = data?.recordsFiltered ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const rowData = useMemo(() => rows.map((row, index) => ({ id: index + 1, ...row })), [rows]);

  const columnDefs = useMemo<ColDef<LeaveConversionRow & { id: number }>[]>(
    () => [
      { headerName: t('leave.requestedOn'), field: 'requested_date', flex: 1.1, minWidth: 160 },
      { headerName: t('leave.from'), field: 'from_leave_type_name', flex: 1, minWidth: 150 },
      { headerName: t('leave.to'), field: 'to_leave_type_name', flex: 1, minWidth: 150 },
      { headerName: t('leave.used'), field: 'leave_used', flex: 0.7, minWidth: 100 },
      { headerName: t('leave.credited'), field: 'leave_credited', flex: 0.8, minWidth: 110 },
      {
        headerName: t('leave.status'),
        field: 'status_label',
        flex: 0.9,
        minWidth: 130,
        cellRenderer: (p: { data?: LeaveConversionRow }) => (
          <span className={`badge ${p.data?.status_class ?? 'bg-secondary'}`}>{p.data?.status_label ?? 'Unknown'}</span>
        ),
      },
      {
        headerName: t('leave.actions'),
        field: 'action_meta',
        flex: 1.35,
        minWidth: 250,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellStyle: { overflow: 'visible' },
        cellRenderer: (p: { data?: LeaveConversionRow & { id: number } }) => {
          const meta = p.data?.action_meta;
          if (!meta || !p.data) return <span className="text-muted">&mdash;</span>;
          const row = p.data;
          const isPending = meta.status === 1;
          return (
            <div className="d-flex flex-nowrap align-items-center gap-1">
              {meta.can_view && (
                <button type="button" className="btn btn-sm btn-outline-primary text-nowrap"
                  style={ACTION_BTN_STYLE}
                  onClick={() => openAction('view', row)}>
                  {t('leave.viewRequest')}
                </button>
              )}
              {isPending && meta.can_cancel && (
                <button type="button" className="btn btn-sm btn-outline-danger text-nowrap"
                  style={ACTION_BTN_STYLE}
                  onClick={() => openAction('cancel', row)}>
                  {t('leave.cancel')}
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [t, openAction],
  );

  const toggleStatus = (val: number) => {
    setStatusFilter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    setPage(0);
  };

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.myLeaveConversion')}</h5>
      <Card className="shadow-sm">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
            <div className="dropdown">
              <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                {t('leave.status')} {statusFilter.length > 0 ? `(${statusFilter.length})` : ''}
              </button>
              <ul className="dropdown-menu">
                {LEAVE_STATUS_OPTIONS.map((opt) => (
                  <li key={opt.value}>
                    <label className="dropdown-item d-flex align-items-center gap-2">
                      <input type="checkbox" checked={statusFilter.includes(opt.value)} onChange={() => toggleStatus(opt.value)} />
                      {opt.label}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ms-auto d-flex align-items-center gap-2">
              <span className="text-muted small">{t('leave.show')}</span>
              <select className="form-select form-select-sm" style={{ width: 80 }} value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}>
                {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="text-muted text-center py-4">{t('leave.loading')}</div>
          ) : rows.length === 0 ? (
            <div className="text-muted text-center py-4">{t('leave.noConversionHistoryFound')}</div>
          ) : (
            <div className="ag-theme-quartz leave-ag-grid" style={{ width: '100%' }}>
              <AgGridReact
                theme="legacy"
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={AG_DEFAULT_COL_DEF}
                domLayout="autoHeight"
                pagination={false}
                animateRows={true}
                suppressPaginationPanel={true}
              />
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-2">
            <span className="text-muted small">
              {total > 0 ? t('leave.showingRangeOf', { from: page * pageSize + 1, to: Math.min((page + 1) * pageSize, total), total }) : ''}
            </span>
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-outline-secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>&laquo;</button>
              <span className="btn btn-sm disabled">{page + 1} / {totalPages}</span>
              <button className="btn btn-sm btn-outline-secondary" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>&raquo;</button>
            </div>
          </div>
        </div>
      </Card>

      {/* ── View Modal ── */}
      {actionMode === 'view' && activeRow && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content border-0 shadow-sm rounded-4">
                <div className="modal-header bg-info text-white rounded-top-4 border-bottom-0">
                  <h5 className="modal-title mb-0">
                    <i className="bi bi-arrow-left-right me-2" />
                    {t('leave.conversionDetails')}
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={closeAction} />
                </div>
                <div className="modal-body px-3 py-3" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
                  {viewDetailLoading ? (
                    <div className="text-center py-4"><span className="spinner-border text-info" /></div>
                  ) : viewDetail ? (
                    <ConversionDetailView data={viewDetail} />
                  ) : (
                    <div className="alert alert-danger py-2 mb-0" role="alert">{t('leave.failedToLoadActionContent')}</div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeAction}>{t('leave.close')}</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Cancel Confirm Modal ── */}
      {actionMode === 'cancel' && activeRow && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-sm rounded-4">
                <div className="modal-header bg-danger text-white rounded-top-4 border-bottom-0">
                  <h5 className="modal-title mb-0">
                    <i className="bi bi-x-octagon me-2" />
                    {t('leave.cancelConversionTitle')}
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={closeAction} />
                </div>
                <div className="modal-body px-4 py-3">
                  {cancelSuccess ? (
                    <div className="alert alert-success py-2">
                      <i className="bi bi-check-circle me-1" />{t('leave.conversionCancelSuccess')}
                    </div>
                  ) : (
                    <>
                      {cancelError && <div className="alert alert-danger py-2 mb-3">{cancelError}</div>}
                      <p>{t('leave.confirmCancelConversion')}</p>
                      <div className="text-muted small">
                        <span className="me-3"><strong>{t('leave.from')}:</strong> {activeRow.from_leave_type_name}</span>
                        <span><strong>{t('leave.to')}:</strong> {activeRow.to_leave_type_name}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeAction} disabled={cancelMutation.isPending}>
                    {t('leave.noKeepIt')}
                  </button>
                  {!cancelSuccess && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={cancelMutation.isPending}
                      onClick={() => {
                        setCancelError('');
                        cancelMutation.mutate(activeRow.action_meta!.id, {
                          onSuccess: () => { setCancelSuccess(true); setTimeout(closeAction, 1200); },
                          onError: (err) => setCancelError(err instanceof Error ? err.message : t('leave.failedToCancel')),
                        });
                      }}
                    >
                      {cancelMutation.isPending
                        ? <><span className="spinner-border spinner-border-sm me-2" />{t('leave.cancelling')}</>
                        : <><i className="bi bi-x-octagon me-1" />{t('leave.yesCancelRequest')}</>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
