'use client';
import React from 'react';
import Card from '@/themes/nifty/components/ui-element/Card';
import Alert from '@/themes/nifty/components/ui-element/Alert';
import SummaryEmployeeGrid from './SummaryEmployeeGrid';
import { useSummaryEmployeesCardView } from '@/hooks/summary/useSummaryEmployeesCardView';
import { type EmployeeClickHandler, type TeamSummaryEmployee } from './teamSummaryHelpers';

type SummaryEmployeesCardProps = {
  employees: TeamSummaryEmployee[];
  onEmployeeClick: EmployeeClickHandler;
  title: string;
  emptyDirectKey: string;
  emptyIndirectKey: string;
  loading?: boolean;
  type?: 'direct' | 'indirect';
  forceScroll?: boolean;
  cardClass: string;
  footerClass: string;
};

export default function SummaryEmployeesCard({
  employees,
  onEmployeeClick,
  title,
  emptyDirectKey,
  emptyIndirectKey,
  loading = false,
  type = 'direct',
  forceScroll = false,
  cardClass,
  footerClass,
}: SummaryEmployeesCardProps) {
  const {
    t,
    employeeGridStyle,
    isLoadingMore,
    scrollRef,
    enableScroll,
    visibleEmployees,
  } = useSummaryEmployeesCardView(employees, type, { forceScroll });

  const emptyMessage = type === 'direct' ? t(emptyDirectKey) : t(emptyIndirectKey);

  const renderSkeletonEmployees = () => (
    <div className="summary-employeeGrid" style={employeeGridStyle} aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={`employee-skeleton-${index}`} className="summary-employeeTile placeholder-glow">
          <span className="placeholder w-75 d-block mb-2"></span>
          <span className="placeholder rounded-circle summary-employeeAvatar"></span>
        </div>
      ))}
    </div>
  );

  return (
    <Card className={`mb-3 shadow overflow-hidden rounded-4 ${cardClass}`}>
      <div className="border-bottom px-4 py-3 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <span className="d-inline-flex align-items-center justify-content-center rounded-3 text-primary flex-shrink-0 p-1 px-2">
            <i className="pli-users fs-6"></i>
          </span>
          <span className="fw-bold fs-6 text-truncate">{title}</span>
          {loading && employees.length === 0 ? (
            <span className="placeholder rounded-pill d-inline-block px-3 py-1" aria-hidden="true"></span>
          ) : (
            <span className="badge rounded-pill bg-transparent text-secondary">{employees.length}</span>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className={`summary-cardBodyInner p-4${enableScroll ? ' overflow-y-auto scrollbar-thin' : ''}`}
      >
        {loading && employees.length === 0 ? (
          renderSkeletonEmployees()
        ) : employees.length === 0 ? (
          <Alert className="alert-warning mb-0 py-3 px-3 rounded-3 border d-flex align-items-center justify-content-center gap-2 fw-semibold w-100">
            <i className="pli-information fs-5"></i>
            <span>{emptyMessage}</span>
          </Alert>
        ) : (
          <>
            <SummaryEmployeeGrid
              employees={visibleEmployees}
              onEmployeeClick={onEmployeeClick}
              gridStyle={employeeGridStyle}
            />
            {isLoadingMore ? (
              <div className="summary-loadingGradient d-flex align-items-center px-3 placeholder-glow" aria-hidden="true">
                <span className="placeholder col-2 me-2"></span>
                <span className="placeholder col-3"></span>
              </div>
            ) : null}
          </>
        )}
      </div>
      <div className={footerClass}></div>
    </Card>
  );
}
