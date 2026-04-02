'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useTranslations } from 'next-intl';
import type { ColDef } from 'ag-grid-community';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useWfhRequests, type WfhParams, type WfhRow, AG_DEFAULT_COL_DEF, LEAVE_STATUS_OPTIONS } from '@/hooks/me-leave/useLeave';

export default function WfhSection({ year, onLoadingChange }: { year: number; onLoadingChange?: (loading: boolean) => void }) {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<number[]>([]);

  const params: WfhParams = {
    draw: 1,
    start: page * pageSize,
    length: pageSize,
    year,
    'search[value]': search,
    ...(statusFilter.length > 0 && { status: statusFilter }),
  };

  const { data, isLoading } = useWfhRequests(params);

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

  const columnDefs = useMemo<ColDef<WfhRow & { id: number }>[]>(
    () => [
      { headerName: t('leave.requestedOn'), field: 'requested_on', flex: 1, minWidth: 140 },
      { headerName: t('leave.wfhStartDate'), field: 'wfh_start_date', flex: 1, minWidth: 140 },
      { headerName: t('leave.wfhEndDate'), field: 'wfh_end_date', flex: 1, minWidth: 140 },
      { headerName: t('leave.reason'), field: 'reason', flex: 1.5, minWidth: 200, valueFormatter: (p) => p.value || t('leave.notAvailable') },
      {
        headerName: t('leave.status'),
        field: 'status_label',
        flex: 0.9,
        minWidth: 130,
        cellRenderer: (p: { data?: WfhRow }) => (
          <span className={`badge ${p.data?.status_class ?? 'bg-secondary'}`}>{p.data?.status_label ?? 'Unknown'}</span>
        ),
      },
    ],
    [t],
  );

  const toggleStatus = (val: number) => {
    setStatusFilter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    setPage(0);
  };

  return (
    <div className="mb-4">
      <h5 className="mb-3">{t('leave.myWfhRequests')}</h5>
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
              <select
                className="form-select form-select-sm"
                style={{ width: 80 }}
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
              >
                {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="text-muted text-center py-4">{t('leave.loading')}</div>
          ) : rows.length === 0 ? (
            <div className="text-muted text-center py-4">{t('leave.noWfhRequestsFound')}</div>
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
              {total > 0
                ? t('leave.showingRangeOf', { from: page * pageSize + 1, to: Math.min((page + 1) * pageSize, total), total })
                : ''}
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
