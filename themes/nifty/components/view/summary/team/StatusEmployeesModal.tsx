'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import { getTeamEmployeeName, type TeamSummaryEmployee } from './teamSummaryHelpers';
import { getStatusColumnValue, useStatusEmployeesModalView } from '@/hooks/summary/useStatusEmployeesModalView';

type StatusEmployeesModalProps = {
  isOpen: boolean;
  title: string;
  statusId?: string;
  employees: TeamSummaryEmployee[];
  onClose: () => void;
};

const pageSizeOptions = [10, 25, 50];

export default function StatusEmployeesModal({ isOpen, title, statusId, employees, onClose }: StatusEmployeesModalProps) {
  const t = useTranslations();

  const {
    searchTerm,
    setSearchTerm,
    pageSize,
    setPageSize,
    setPage,
    columns,
    filteredEmployees,
    paginatedEmployees,
    safePage,
    totalPages,
    handleExport,
  } = useStatusEmployeesModalView({
    isOpen,
    title,
    statusId,
    employees,
    onClose,
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="summary-statusPanel position-fixed end-0 h-100 bg-body-tertiary border-start shadow-lg d-flex flex-column" role="dialog" aria-modal="true">
        <div className="px-4 py-3 border-bottom bg-body d-flex align-items-center justify-content-between flex-shrink-0">
          <h5 className="mb-0 text-body">{title}: {t('followBack.my-team.viewEmployees')}</h5>
          <button
            type="button"
            className="btn btn-link text-body-secondary text-decoration-none p-0"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <i className="pli-cross"></i>
          </button>
        </div>

        <div className="flex-grow-1 overflow-auto p-3 p-lg-4">
          <Card className="h-100 border-0 shadow-sm rounded-3 overflow-hidden bg-body">
            <div className="card-header bg-transparent border-bottom py-3 px-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 text-body-secondary">
                <div className="d-flex align-items-center gap-2">
                  <span>{t('table.showing')}</span>
                  <select
                    className="summary-statusPageSize form-select"
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value));
                      setPage(1);
                    }}
                  >
                    {pageSizeOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                  <span>{t('table.entriesPerPage')}</span>
                </div>

                <button
                  type="button"
                  className="btn btn-success d-flex align-items-center gap-2 px-3"
                  onClick={handleExport}
                >
                  <i className="pli-download-from-cloud"></i>
                  <span>{t('table.export')}</span>
                  <i className="pli-arrow-down"></i>
                </button>

                <div className="d-flex align-items-center gap-2 text-body-secondary ms-lg-auto">
                  <label htmlFor="status-employees-search">{t('common.search')}:</label>
                  <input
                    id="status-employees-search"
                    type="search"
                    className="summary-statusSearchInput form-control"
                    placeholder=""
                    value={searchTerm}
                    onChange={(event) => {
                      setSearchTerm(event.target.value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="card-body p-0 bg-body">
              <div className="table-responsive tanstack-table-wrapper">
                <table className="table table-striped table-hover tanstack-table align-middle mb-0 small">
                  <thead className="sticky-top bg-body-tertiary">
                    <tr className="text-body">
                      {columns.map((column) => (
                        <th key={column.key} className="fw-semibold py-2 px-3">{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length} className="text-center py-5 text-body-secondary">
                          {t('table.noEmployeeDataFound')}
                        </td>
                      </tr>
                    ) : (
                      paginatedEmployees.map((employee, index) => {
                        const fullName = getTeamEmployeeName(employee);

                        return (
                          <tr key={employee.emp_number ?? `${fullName}-${index}`}>
                            {columns.map((column) => (
                              <td key={column.key} className="py-2 px-3 text-body">{getStatusColumnValue(employee, column.key)}</td>
                            ))}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card-footer bg-transparent border-top px-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-3 text-body-secondary">
              <div>
                {t('table.showing')} {filteredEmployees.length === 0 ? 0 : (safePage - 1) * pageSize + 1} {t('table.to')} {Math.min(safePage * pageSize, filteredEmployees.length)} {t('table.totalRecords')} {filteredEmployees.length}
              </div>

              <ul className="pagination mb-0">
                <li className={`page-item${safePage === 1 ? ' disabled' : ''}`}>
                  <button type="button" className="page-link" onClick={() => setPage(1)} aria-label={t('table.first')}>
                    «
                  </button>
                </li>
                <li className={`page-item${safePage === 1 ? ' disabled' : ''}`}>
                  <button type="button" className="page-link" onClick={() => setPage((prev) => Math.max(1, prev - 1))} aria-label={t('table.previous')}>
                    ‹
                  </button>
                </li>
                <li className="page-item active">
                  <span className="page-link bg-info border-info">{safePage}</span>
                </li>
                <li className={`page-item${safePage >= totalPages ? ' disabled' : ''}`}>
                  <button type="button" className="page-link" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} aria-label={t('table.next')}>
                    ›
                  </button>
                </li>
                <li className={`page-item${safePage >= totalPages ? ' disabled' : ''}`}>
                  <button type="button" className="page-link" onClick={() => setPage(totalPages)} aria-label={t('table.last')}>
                    »
                  </button>
                </li>
              </ul>
            </div>
          </Card>
        </div>
      </div>

      <div className="modal-backdrop fade show opacity-50" onClick={onClose}></div>
    </>
  );
}