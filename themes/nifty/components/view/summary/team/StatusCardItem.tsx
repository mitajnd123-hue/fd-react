'use client';
import React from 'react';
import Card from '@/themes/nifty/components/ui-element/Card';
import type { StatusCardItem as StatusCardViewModel } from '@/hooks/summary/useStatusCardsView';

type StatusCardItemProps = {
  status: StatusCardViewModel & {
    textClass: string;
    cardClass: string;
    iconClass: string;
    iconWrapperClass: string;
    footerClass: string;
  };
  onOpenEmployees: () => void;
  viewEmployeesLabel: string;
};

export default function StatusCardItem({
  status,
  onOpenEmployees,
  viewEmployeesLabel,
}: StatusCardItemProps) {
  return (
    <Card className={`shadow border border-light-subtle overflow-hidden rounded-4 ${status.cardClass}`}>
      <div className="card-header toolbar px-4 py-3">
        <div className="toolbar-start min-w-0">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <h5 className="m-0 fw-semibold text-truncate summary-statusTitle">{status.label}</h5>
          </div>
        </div>
      </div>

      <div
        id={`status-card-${status.id}`}
        className="summary-statusContent"
        aria-hidden={false}
      >
        <div className="card-body px-4 py-4">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="flex-grow-1 min-w-0">
              <div className="d-flex align-items-end gap-2 mb-2">
                <span className={`summary-statusValue fw-bold lh-1 ${status.textClass}`}>{status.value}</span>
              </div>
              <div className="summary-statusActionSlot">
                {status.employees.length > 0 ? (
                  <button
                    type="button"
                    className={`btn btn-sm btn-link text-decoration-none p-0 fw-semibold summary-statusLink ${status.textClass}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEmployees();
                    }}
                  >
                    {viewEmployeesLabel} &rsaquo;
                  </button>
                ) : (
                  <span className="summary-statusLinkPlaceholder" aria-hidden="true"></span>
                )}
              </div>
            </div>

            <div className={`d-flex align-items-center justify-content-center rounded-3 shadow-sm border border-white border-opacity-50 flex-shrink-0 summary-statusDisplayIcon ${status.iconWrapperClass}`}>
              <i className={`${status.iconClass} summary-statusDisplayIconGlyph`}></i>
            </div>
          </div>
        </div>
      </div>
      <div className={status.footerClass}></div>
    </Card>
  );
}
