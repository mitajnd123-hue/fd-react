'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import SummaryEmployeesCard from './SummaryEmployeesCard';
import { type EmployeeClickHandler, type TeamSummaryEmployee } from './teamSummaryHelpers';

interface OffTodayCardProps {
  employees: TeamSummaryEmployee[];
  onEmployeeClick: EmployeeClickHandler;
  loading?: boolean;
  type?: 'direct' | 'indirect';
}

export default function OffTodayCard({ employees, onEmployeeClick, loading = false, type = 'direct' }: OffTodayCardProps) {
  const t = useTranslations();

  return (
    <SummaryEmployeesCard
      employees={employees}
      onEmployeeClick={onEmployeeClick}
      loading={loading}
      title={t('followBack.my-team.whoIsOffToday')}
      emptyDirectKey="followBack.my-team.noDirectEmployeeOffToday"
      emptyIndirectKey="followBack.my-team.noIndirectEmployeeOffToday"
      type={type}
      cardClass="attendanceCardGreen"
      footerClass="attendanceFooterGreen"
    />
  );
}
