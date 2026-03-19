'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useCompOffs, type CompOffParams, nextAppUrl } from '@/hooks/useLeave';
import { AG_DEFAULT_COL_DEF, LEAVE_STATUS_OPTIONS } from '@/hooks/useLeave';

export default function CompOffSection({ year, onLoadingChange }: { year: number; onLoadingChange?: (loading: boolean) => void }) {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<number[]>([]);

  const params: CompOffParams = {
    draw: 1,
    start: page * pageSize,
    length: pageSize,
    year,
    'search[value]': search,
    ...(statusFilter.length > 0 && { status: statusFilter }),
  };

  const { data, isLoading } = useCompOffs(params);

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  const rows = data?.data ?? [];
  const total = data?.recordsFiltered ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const rowData = useMemo(() => rows.map((row, index) => ({ id: index + 1, ...row })), [rows]);

  const columnDefs = useMemo(
    () => [
      { headerName: t('leave.requestedOn'), field: 'created_at', flex: 1.1, minWidth: 150 },
      { headerName: t('leave.fromDate'), field: 'from_date', flex: 1.1, minWidth: 160 },
      { headerName: t('leave.duration'), field: 'duration', flex: 0.8, minWidth: 120 },
      {
        headerName: t('leave.status'),
        field: 'status_label',
        flex: 0.9,
        minWidth: 130,
        cellRenderer: (params: { data?: { status_class?: string; status_label?: string } }) => (
          <span className={`badge ${params.data?.status_class ?? 'bg-secondary'}`}>{params.data?.status_label ?? 'Unknown'}</span>
        ),
      },
      { headerName: t('leave.reason'), field: 'reason', flex: 1.4, minWidth: 220, valueFormatter: (params: { value?: string }) => params.value || t('leave.notAvailable') },
      {
        headerName: t('leave.actions'),
        field: 'action_meta',
        flex: 1,
        minWidth: 180,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params: {
          data?: {
            action_meta?: {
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
          if (!meta) return <span className="text-muted">—</span>;

          return (
            <div className="d-flex gap-1 flex-wrap">
              {meta.can_view && meta.view_url ? (
                <a className="btn btn-sm btn-outline-primary" href={nextAppUrl(meta.view_url)}>
                  {t('leave.view')}
                </a>
              ) : null}
              {meta.can_edit && meta.edit_url ? (
                <a className="btn btn-sm btn-outline-secondary" href={nextAppUrl(meta.edit_url)}>
                  {t('leave.edit')}
                </a>
              ) : null}
              {meta.can_cancel && meta.cancel_url ? (
                <a className="btn btn-sm btn-outline-danger" href={nextAppUrl(meta.cancel_url)}>
                  {t('leave.cancel')}
                </a>
              ) : null}
            </div>
          );
        },
      },
    ],
    [t]
  );

  const toggleStatus = (val: number) => {
    setStatusFilter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    setPage(0);
  };

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.myCompOffRequests')}</h5>
      <Card className="shadow-sm">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ maxWidth: 220 }}
              placeholder={t('leave.searchPlaceholder')}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            />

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
            <div className="text-muted text-center py-4">{t('leave.noCompOffRequestsFound')}</div>
          ) : (
            <div className="ag-theme-quartz leave-ag-grid" style={{ width: '100%' }}>
              <AgGridReact
                theme="legacy"
                rowData={rowData}
                columnDefs={columnDefs as any}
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
    </div>
  );
}
