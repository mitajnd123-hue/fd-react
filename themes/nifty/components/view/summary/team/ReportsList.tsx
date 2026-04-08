'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useReportsListView } from '@/hooks/summary/useReportsListView';
import { applyTeamEmployeeAvatarFallback, type EmployeeClickHandler, type TeamSummaryEmployee } from './teamSummaryHelpers';

function ReportMetaItem({ icon, value }: { icon: string; value: string }) {
  return (
    <div className="summary-reportMetaRow">
      <i className={`${icon} text-primary summary-reportMetaIcon`}></i>
      <span className="text-body-secondary text-truncate">{value}</span>
    </div>
  );
}

interface ReportsListProps {
  reports: TeamSummaryEmployee[];
  loading?: boolean;
  onEmployeeClick: EmployeeClickHandler;
}

export default function ReportsList({ reports, loading = false, onEmployeeClick }: ReportsListProps) {
  const t = useTranslations();
  const { hasReportCards, visibleReportCards, bottomSentinelRef, hasMore, isLoadingMore } = useReportsListView(reports);

  const renderSkeletonReports = (count: number, keyPrefix: string) => (
    <div className="row g-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={`${keyPrefix}-${index}`}>
          <div className="card h-100 border-0 shadow rounded-4 overflow-hidden summary-reportCard placeholder-glow">
            <div className="summary-reportCover bg-body-secondary bg-opacity-50 position-relative">
              <span className="placeholder rounded-pill position-absolute top-0 start-0 m-2 px-4 py-1"></span>
              <span className="placeholder rounded-circle position-absolute top-0 end-0 m-2 summary-modalBtnSm"></span>
            </div>
            <div className="d-flex justify-content-center summary-reportAvatarFloat">
              <span className="placeholder rounded-circle summary-reportAvatar"></span>
            </div>
            <div className="px-3 pt-1 pb-3 text-center">
              <span className="placeholder col-8 d-block mx-auto mb-2"></span>
              <span className="placeholder col-6 d-block mx-auto mb-3"></span>
              <hr className="my-2 opacity-25" />
              <div className="text-start">
                {Array.from({ length: 3 }).map((__, rowIndex) => (
                  <div className="summary-reportMetaRow" key={`meta-skeleton-${rowIndex}`}>
                    <span className="placeholder rounded-1 summary-reportMetaIcon"></span>
                    <span className="placeholder col-8"></span>
                  </div>
                ))}
              </div>
            </div>
            <div className="attendanceFooterIndigo"></div>
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return renderSkeletonReports(hasReportCards ? 4 : 8, hasReportCards ? 'reports-refresh-skeleton' : 'reports-initial-skeleton');
  }

  return (
    <>
      <div className="row g-4">
        {visibleReportCards.map((card) => {
          const { key, employee, fullName, photoUrl, leave, showLeaveBadge, status, statusClassName, jobTitle, metaItems } = card;

          return (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={key}>
              <Card className="h-100 border-0 shadow rounded-4 overflow-hidden summary-reportCard">

                {/* Cover band */}
                <div className="summary-reportCover bg-primary bg-gradient position-relative">
                  <div className="position-absolute top-0 start-0 m-2 z-1">
                    {showLeaveBadge ? (
                      <span className="badge bg-white text-dark fw-semibold">{leave}</span>
                    ) : (
                      status && <span className={`badge ${statusClassName}`}>{status}</span>
                    )}
                  </div>
                  <button
                    className="summary-reportActionBtn btn btn-sm bg-white bg-opacity-25 border-0 rounded-3 position-absolute top-0 end-0 m-2 z-2"
                    tabIndex={-1}
                    title={t('followBack.my-team.details')}
                    onClick={(e) => onEmployeeClick(employee, e)}
                  >
                    <i className="pli-dot-horizontal text-white"></i>
                  </button>
                </div>

                {/* Avatar overlapping cover */}
                <div className="d-flex justify-content-center summary-reportAvatarFloat">
                  <img
                    src={photoUrl}
                    alt={fullName}
                    width={88}
                    height={88}
                    className="summary-reportAvatar rounded-circle object-fit-cover shadow"
                    onError={(event) => applyTeamEmployeeAvatarFallback(event, employee.gender)}
                  />
                </div>

                {/* Body */}
                <div className="px-3 pt-1 pb-3 text-center">
                  <div className="fw-bold fs-6 text-body text-truncate lh-sm" title={fullName}>{fullName}</div>
                  <div className="small text-primary fst-italic mt-1 mb-2">{jobTitle}</div>
                  <hr className="my-2 opacity-25" />
                  <div className="text-start">
                    {metaItems.map((item) => (
                      <ReportMetaItem key={item.label} icon={item.icon} value={item.value} />
                    ))}
                  </div>
                </div>

                <div className="attendanceFooterIndigo"></div>
              </Card>
            </div>
          );
        })}
      </div>
      {isLoadingMore ? (
        <div className="pt-2">
          {renderSkeletonReports(4, 'reports-more-skeleton')}
        </div>
      ) : null}
      {hasMore ? <div ref={bottomSentinelRef} className="py-1" aria-hidden="true" /> : null}
    </>
  );
}