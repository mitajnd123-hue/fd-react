'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useTranslations } from 'next-intl';
import type { ColDef } from 'ag-grid-community';
import Card from '@/themes/nifty/components/ui-element/Card';
import {
  useLeaveHistory, useLeaveTypes, useRequestViewDetail,
  type LeaveType, type LeaveHistoryParams, type LeaveHistoryRow,
  AG_DEFAULT_COL_DEF, LEAVE_STATUS_OPTIONS,
} from '@/hooks/me-leave/useLeave';
import LeaveDetailView from './LeaveDetailView';
import CancelLeaveForm from './CancelLeaveForm';
import EditLeaveForm from './EditLeaveForm';

const ACTION_BTN_STYLE = { padding: '0.2rem 0.45rem', lineHeight: 1.15 } as const;
const OFFCANVAS_WIDTH = 420;

export default function LeaveHistorySection({ year, onLoadingChange }: { year: number; onLoadingChange?: (loading: boolean) => void }) {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [search, setSearch] = useState('');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState<number[]>([]);
  const [statusFilter, setStatusFilter] = useState<number[]>([]);
  const [actionMode, setActionMode] = useState<'view' | 'edit' | 'cancel' | null>(null);
  const [actionLeaveId, setActionLeaveId] = useState<number | null>(null);
  const [actionTitle, setActionTitle] = useState('');
  const isEditPanelOpen = actionMode === 'edit';

  const { data: leaveTypesData, isLoading: isLeaveTypesLoading } = useLeaveTypes(year);
  const leaveTypes: LeaveType[] = leaveTypesData?.data ?? [];

  const needsDetail = actionMode === 'view' || actionMode === 'edit';
  const { data: viewData, isLoading: detailLoading, isError: detailIsError } = useRequestViewDetail(
    'leave',
    needsDetail ? actionLeaveId : null,
  );

  useEffect(() => {
    setPage(0);
  }, [year]);

  const params: LeaveHistoryParams = {
    draw: 1,
    start: page * pageSize,
    length: pageSize,
    year,
    'search[value]': search,
    ...(leaveTypeFilter.length > 0 && { leave_type: leaveTypeFilter }),
    ...(statusFilter.length > 0 && { status: statusFilter }),
  };

  const { data, isLoading, isError } = useLeaveHistory(params);
  const sectionLoading = isLoading || isLeaveTypesLoading;

  useEffect(() => {
    onLoadingChange?.(sectionLoading);
  }, [sectionLoading, onLoadingChange]);

  const rows = data?.data ?? [];
  const total = data?.recordsFiltered ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const closeActionModal = () => {
    setActionMode(null);
    setActionLeaveId(null);
    setActionTitle('');
  };

  const openHistoryAction = useCallback((mode: 'view' | 'edit' | 'cancel', leaveId: number) => {
    const titleMap = {
      view: t('leave.leaveDetails'),
      edit: t('leave.editLeaveRequest'),
      cancel: t('leave.cancelLeave'),
    } as const;
    setActionMode(mode);
    setActionLeaveId(leaveId);
    setActionTitle(titleMap[mode]);
  }, [t]);

  const rowData = useMemo(() => rows.map((row, index) => ({ id: index + 1, ...row })), [rows]);

  const columnDefs = useMemo<ColDef<LeaveHistoryRow & { id: number }>[]>(
    () => [
      {
        headerName: t('leave.date'),
        field: 'leave_date',
        flex: 1.4,
        minWidth: 200,
        cellRenderer: (params: { value?: string }) => <span dangerouslySetInnerHTML={{ __html: params.value ?? '—' }} />,
      },
      {
        headerName: t('leave.leaveType'),
        field: 'leave_type',
        flex: 1.2,
        minWidth: 180,
        cellRenderer: (params: { value?: string }) => <span dangerouslySetInnerHTML={{ __html: params.value ?? '—' }} />,
      },
      {
        headerName: t('leave.status'),
        field: 'status',
        flex: 1,
        minWidth: 150,
        cellRenderer: (params: { value?: string }) => <span dangerouslySetInnerHTML={{ __html: params.value ?? '—' }} />,
      },
      { headerName: t('leave.requestedBy'), field: 'requested_by', flex: 1.1, minWidth: 170 },
      { headerName: t('leave.appliedOn'), field: 'applied_on', flex: 1, minWidth: 140 },
      { headerName: t('leave.note'), field: 'leave_note', flex: 1, minWidth: 150, valueFormatter: (params: { value?: string }) => params.value || t('leave.notAvailable') },
      {
        headerName: t('leave.actions'),
        field: 'action_meta',
        flex: 1.35,
        minWidth: 250,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellStyle: { overflow: 'visible' },
        cellRenderer: (params: {
          data?: {
            status?: string;
            action_meta?: {
              id: number;
              status?: number;
              can_view?: boolean;
              can_edit?: boolean;
              can_cancel?: boolean;
              view_url?: string;
              edit_url?: string | null;
              cancel_url?: string | null;
            };
          };
        }) => {
          const meta = params.data?.action_meta;
          if (!meta) return <span className="text-muted"></span>;
          const isPendingRow = /pending/i.test(String(params.data?.status ?? ''));// note: its an regex pattern test to check if status contains "pending" (case-insensitive), as there might be multiple pending-related statuses like "Pending Approval", "Pending Cancellation", etc.
          return (
            <div className="d-flex flex-nowrap align-items-center gap-1">
              {meta.can_view && meta.view_url ? (
                <button type="button" className="btn btn-sm btn-outline-primary text-nowrap"
                  style={ACTION_BTN_STYLE}
                  onClick={() => openHistoryAction('view', meta.id)}>
                  {t('leave.viewRequest')}
                </button>
              ) : null}
              {isPendingRow && meta.can_edit && meta.edit_url ? (
                <button type="button" className="btn btn-sm btn-outline-secondary text-nowrap"
                  style={ACTION_BTN_STYLE}
                  onClick={() => openHistoryAction('edit', meta.id)}>
                  {t('leave.edit')}
                </button>
              ) : null}
              {isPendingRow && meta.can_cancel ? (
                <button type="button" className="btn btn-sm btn-outline-danger text-nowrap"
                  style={ACTION_BTN_STYLE}
                  onClick={() => openHistoryAction('cancel', meta.id)}>
                  {t('leave.cancelDelete')}
                </button>
              ) : null}
            </div>
          );
        },
      },
    ],
    [t, openHistoryAction]
  );

  const toggleLeaveType = (val: number) => {
    setLeaveTypeFilter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    setPage(0);
  };

  const toggleStatus = (val: number) => {
    setStatusFilter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    setPage(0);
  };

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.myLeaveHistory')}</h5>
      <Card className="shadow-sm">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
            <div className="dropdown">
              <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                {t('leave.leaveType')} {leaveTypeFilter.length > 0 ? `(${leaveTypeFilter.length})` : ''}
              </button>
              <ul className="dropdown-menu" style={{ maxHeight: 240, overflowY: 'auto' }}>
                {leaveTypes.map((lt) => (
                  <li key={lt.id}>
                    <label className="dropdown-item d-flex align-items-center gap-2">
                      <input type="checkbox" checked={leaveTypeFilter.includes(lt.id)} onChange={() => toggleLeaveType(lt.id)} />
                      {lt.name}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <input type="text" className="form-control form-control-sm" style={{ maxWidth: 220 }}
              placeholder={t('leave.searchPlaceholder')} value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }} />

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
              <select className="form-select form-select-sm" style={{ width: 80 }} value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}>
                {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {isError && <div className="alert alert-danger py-2" role="alert">{t('leave.failedToLoadLeaveHistory')}</div>}

          {sectionLoading ? (
            <div className="text-muted text-center py-4">{t('leave.loading')}</div>
          ) : rows.length === 0 ? (
            <div className="text-muted text-center py-4">{t('leave.noLeaveHistoryFound')}</div>
          ) : (
            <div className="ag-theme-quartz leave-ag-grid" style={{ width: '100%' }}>
              <AgGridReact theme="legacy" rowData={rowData} columnDefs={columnDefs}
                defaultColDef={AG_DEFAULT_COL_DEF} domLayout="autoHeight"
                pagination={false} animateRows={true} suppressPaginationPanel={true} />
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

      {/* View / Cancel modal */}
      {actionMode && !isEditPanelOpen && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow-sm rounded-4">
                <div className={`modal-header ${actionMode === 'cancel' ? 'bg-danger' : 'bg-info'} text-white rounded-top-4 border-bottom-0`}>
                  <h5 className="modal-title mb-0">{actionTitle}</h5>
                  <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={closeActionModal} />
                </div>
                <div className="modal-body px-4 py-3">
                  {actionMode === 'cancel' && actionLeaveId ? (
                    <CancelLeaveForm leaveId={actionLeaveId} onSuccess={closeActionModal} onClose={closeActionModal} />
                  ) : detailLoading ? (
                    <div className="text-center py-4 text-muted">{t('leave.loading')}</div>
                  ) : detailIsError ? (
                    <div className="alert alert-danger py-2 mb-0" role="alert">{t('leave.failedToLoadActionContent')}</div>
                  ) : viewData && actionMode === 'view' ? (
                    <LeaveDetailView data={viewData} />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit offcanvas */}
      {isEditPanelOpen && (
        <>
          <div className="offcanvas-backdrop fade show" onClick={closeActionModal} />
          <div className="offcanvas offcanvas-end show" tabIndex={-1}
            style={{ visibility: 'visible', zIndex: 1045, width: OFFCANVAS_WIDTH }} aria-modal="true" role="dialog">
            <div className="offcanvas-header border-bottom">
              <h5 className="offcanvas-title">{actionTitle || t('leave.editLeaveRequest')}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={closeActionModal} />
            </div>
            <div className="offcanvas-body">
              {detailLoading ? (
                <div className="text-center py-4 text-muted">{t('leave.loading')}</div>
              ) : detailIsError ? (
                <div className="alert alert-danger py-2 mb-0" role="alert">{t('leave.failedToLoadActionContent')}</div>
              ) : viewData && actionLeaveId ? (
                <EditLeaveForm
                  leaveId={actionLeaveId}
                  initialData={viewData}
                  leaveTypes={leaveTypes}
                  onSuccess={closeActionModal}
                  onClose={closeActionModal}
                />
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

