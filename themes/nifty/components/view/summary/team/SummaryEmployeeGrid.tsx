'use client';
import React from 'react';
import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import {
  applyTeamEmployeeAvatarFallback,
  getTeamEmployeeAvatar,
  getTeamEmployeeName,
  type EmployeeClickHandler,
  type TeamSummaryEmployee,
} from './teamSummaryHelpers';

interface SummaryEmployeeGridProps {
  employees: TeamSummaryEmployee[];
  onEmployeeClick: EmployeeClickHandler;
  gridStyle: CSSProperties;
}

export default function SummaryEmployeeGrid({ employees, onEmployeeClick, gridStyle }: SummaryEmployeeGridProps) {
  const t = useTranslations();

  return (
    <div className="summary-employeeGrid" style={gridStyle}>
      {employees.map((employee, index) => {
        const fullName = getTeamEmployeeName(employee);

        return (
          <div
            key={employee.emp_number ?? index}
            className="summary-employeeTile"
          >
            <span className="summary-employeeName" title={fullName}>{fullName}</span>
            <div className="summary-employeeAvatarWrap">
              <img
                src={getTeamEmployeeAvatar(employee)}
                alt={fullName}
                width={64}
                height={64}
                className="summary-employeeAvatar rounded-circle border border-2 object-fit-cover bg-body-tertiary"
                onError={(event) => applyTeamEmployeeAvatarFallback(event, employee.gender)}
              />
              <button
                className="btn btn-sm btn-light border-0 rounded-circle summary-employeeAction"
                tabIndex={-1}
                title={t('followBack.my-team.details')}
                onClick={(event) => onEmployeeClick(employee, event)}
              >
                <i className="pli-dot-horizontal"></i>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}