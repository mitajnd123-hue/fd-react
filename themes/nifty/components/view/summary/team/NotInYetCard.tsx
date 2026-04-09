'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import SummaryEmployeesCard from './SummaryEmployeesCard';
import { type EmployeeClickHandler, type TeamSummaryEmployee } from './teamSummaryHelpers';

interface NotInYetCardProps {
  employees: TeamSummaryEmployee[];
  onEmployeeClick: EmployeeClickHandler;
  loading?: boolean;
  type?: 'direct' | 'indirect';
}

export default function NotInYetCard({ employees, onEmployeeClick, loading = false, type = 'direct' }: NotInYetCardProps) {
  const t = useTranslations();

  return (
    <SummaryEmployeesCard
      employees={employees}
      onEmployeeClick={onEmployeeClick}
      loading={loading}
      title={t('followBack.my-team.notInYetToday')}
      emptyDirectKey="followBack.my-team.allDirectEmployeesAlreadyIn"
      emptyIndirectKey="followBack.my-team.allIndirectEmployeesAlreadyIn"
      type={type}
      forceScroll
      cardClass="attendanceCardAmber"
      footerClass="attendanceFooterAmber"
    />
  );
}
