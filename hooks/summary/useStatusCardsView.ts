'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

export interface StatusCardItem {
  id: string;
  label: string;
  value: number;
  employees: TeamSummaryEmployee[];
  tone: 'info' | 'danger';
}

const toneClassMap = {
  info: {
    textClass: 'text-info',
    cardClass: 'attendanceCardBlue',
    iconClass: 'pli-clock text-info',
    iconWrapperClass: 'attendanceIconBlue',
    footerClass: 'attendanceFooterBlue',
  },
  danger: {
    textClass: 'text-danger',
    cardClass: 'attendanceCardAmber',
    iconClass: 'pli-warning-window text-warning',
    iconWrapperClass: 'attendanceIconAmber',
    footerClass: 'attendanceFooterAmber',
  },
};

export function useStatusCardsView(statusList: StatusCardItem[]) {
  const t = useTranslations();
  const [selectedStatus, setSelectedStatus] = useState<StatusCardItem | null>(null);

  const defaultStatusList: StatusCardItem[] = [
    { id: 'on-time', label: t('followBack.my-team.statusOnTimeToday'), value: 0, employees: [], tone: 'info' },
    { id: 'late-arrivals', label: t('followBack.my-team.statusLateArrivalsToday'), value: 0, employees: [], tone: 'danger' },
  ];

  const resolvedStatusList = statusList.length > 0 ? statusList : defaultStatusList;
  const statusCards = useMemo(
    () => resolvedStatusList.map((status) => ({
      ...status,
      ...(toneClassMap[status.tone] || toneClassMap.info),
    })),
    [resolvedStatusList]
  );
  const modalEmployees = selectedStatus?.employees || [];

  const handleOpenStatus = (status: StatusCardItem) => setSelectedStatus(status);
  const handleCloseStatus = () => setSelectedStatus(null);

  return {
    selectedStatus,
    statusCards,
    modalEmployees,
    handleOpenStatus,
    handleCloseStatus,
  };
}