'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import StatusEmployeesModal from './StatusEmployeesModal';
import StatusCardItem from './StatusCardItem';
import { useStatusCardsView, type StatusCardItem as StatusCardDataItem } from '@/hooks/summary/useStatusCardsView';

interface StatusCardsProps {
  statusList?: StatusCardDataItem[];
  loading?: boolean;
}

export default function StatusCards({ statusList = [], loading }: StatusCardsProps) {
  const t = useTranslations();

  const {
    selectedStatus,
    statusCards,
    modalEmployees,
    handleOpenStatus,
    handleCloseStatus,
  } = useStatusCardsView(statusList);

  const renderSkeletonCards = () => (
    <>
      {[0, 1].map((index) => (
        <div className="col-md-6" key={`status-skeleton-${index}`} aria-hidden="true">
          <div className="card border-0 shadow-sm rounded-4 placeholder-glow h-100">
            <div className="card-body p-3 p-sm-4">
              <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
                <div className="w-100">
                  <span className="placeholder col-7 mb-2 d-block"></span>
                  <span className="placeholder col-4 d-block"></span>
                </div>
                <span className="placeholder rounded-3 flex-shrink-0 summary-statusDisplayIcon"></span>
              </div>
              <span className="placeholder col-4 d-block mb-3 py-3"></span>
              <span className="placeholder col-5 d-block"></span>
            </div>
          </div>
        </div>
      ))}
    </>
  );

  return (
    <>
      <div className="row g-3 mb-4">
        {loading ? (
          renderSkeletonCards()
        ) : (
          statusCards.map((status) => {
            return (
              <div className="col-md-6" key={status.id}>
                <StatusCardItem
                  status={status}
                  onOpenEmployees={() => handleOpenStatus(status)}
                  viewEmployeesLabel={t('followBack.my-team.viewEmployees')}
                />
              </div>
            );
          })
        )}
      </div>

      <StatusEmployeesModal
        isOpen={!!selectedStatus}
        title={selectedStatus?.label || t('table.employee')}
        statusId={selectedStatus?.id}
        employees={modalEmployees}
        onClose={handleCloseStatus}
      />
    </>
  );
}
