'use client';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { prefetchTeamSummary, teamSummaryQueryKey, useTeamSummary } from '@/hooks/summary/useTeamSummary';
import { useTeamSummaryMenus } from '@/hooks/summary/useTeamSummaryMenus';
import { getSummaryEmployeeBuckets } from '@/hooks/summary/summaryHookUtils';
import { getMonthStartString, type SummaryTeamType, type TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

export function useTeamSummaryView() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const summaryMonth = useMemo(() => getMonthStartString(new Date()), []);
  const [tab, setTab] = useState<SummaryTeamType>('direct');

  const { data: menus, isLoading: menusLoading, error: menusError } = useTeamSummaryMenus();

  const availableMenuTypes = useMemo<SummaryTeamType[]>(() => {
    if (!menus || menus.length === 0) return ['direct'];

    const menuTypes = new Set(
      menus
        .map((menu) => (menu.type === 'indirect' ? 'indirect' : menu.type === 'direct' ? 'direct' : null))
        .filter((type): type is SummaryTeamType => type !== null)
    );

    if (menuTypes.size === 0) return ['direct'];
    return Array.from(menuTypes);
  }, [menus]);

  const activeTab = useMemo<SummaryTeamType>(() => {
    const menuTypes = new Set(availableMenuTypes);
    if (menuTypes.has(tab)) return tab;
    return menuTypes.has('direct') ? 'direct' : availableMenuTypes[0];
  }, [availableMenuTypes, tab]);

  const { data: summaryData, isLoading: summaryLoading, error: summaryError } = useTeamSummary({
    type: activeTab,
    month: summaryMonth,
  });

  // Prefetch all available tabs upfront for faster switching (especially first click)
  useEffect(() => {
    if (availableMenuTypes.length === 0) return;

    availableMenuTypes.forEach((menuType) => {
      void prefetchTeamSummary(queryClient, { type: menuType, month: summaryMonth });
    });
  }, [availableMenuTypes, queryClient, summaryMonth]);

  const [modalEmployee, setModalEmployee] = useState<TeamSummaryEmployee | null>(null);
  const [modalAnchorEl, setModalAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleEmployeeClick = (employee: TeamSummaryEmployee, event: React.MouseEvent<HTMLButtonElement>) => {
    setModalEmployee(employee);
    setModalAnchorEl(event.currentTarget);
  };

  const handleCloseModal = () => {
    setModalEmployee(null);
    setModalAnchorEl(null);
  };

  const { allEmployees, employeesOffToday, employeesNotInYet } = getSummaryEmployeeBuckets(summaryData);

  const onTimeEmployees = allEmployees.filter((emp) => emp.is_on_time === true);
  const lateArrivalEmployees = allEmployees.filter((emp) => emp.is_on_time === false && emp.clock_in_time != null);

  const onTimeCount = summaryData?.onTimeCount ?? onTimeEmployees.length;
  const lateTimeCount = summaryData?.lateTimeCount ?? lateArrivalEmployees.length;

  const statusList = [
    { id: 'on-time', label: t('followBack.my-team.statusOnTimeToday'), value: onTimeCount, employees: onTimeEmployees, tone: 'info' as const },
    { id: 'late-arrivals', label: t('followBack.my-team.statusLateArrivalsToday'), value: lateTimeCount, employees: lateArrivalEmployees, tone: 'danger' as const },
  ];

  const reportTitle =
    activeTab === 'direct'
      ? `${t('followBack.my-team.directReports')} (${allEmployees.length})`
      : `${t('followBack.my-team.indirectReports')} (${allEmployees.length})`;

  const handleTabChange = async (nextTab: SummaryTeamType) => {
    if (nextTab === activeTab) return;

    const queryKey = teamSummaryQueryKey({ type: nextTab, month: summaryMonth });
    if (queryClient.getQueryState(queryKey)?.status === 'success') {
      setTab(nextTab);
      return;
    }

    // Await the prefetch to ensure data is ready before switching tabs
    await prefetchTeamSummary(queryClient, { type: nextTab, month: summaryMonth });

    setTab(nextTab);
  };

  return {
    tab: activeTab,
    setTab: handleTabChange,
    reportTitle,
    menus,
    menusLoading,
    menusError,
    summaryLoading,
    summaryError,
    employeesOffToday,
    employeesNotInYet,
    reports: allEmployees,
    statusList,
    modalEmployee,
    modalAnchorEl,
    handleEmployeeClick,
    handleCloseModal,
  };
}