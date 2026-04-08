'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  getEmployeeAssignedShift,
  getEmployeeClockInTime,
  getEmployeeDelay,
  getEmployeeDepartment,
  getEmployeeJobTitle,
  getTeamEmployeeLocation,
  getTeamEmployeeName,
  type TeamSummaryEmployee,
} from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';
import { useEscapeKey } from '@/hooks/summary/summaryHookUtils';

export type StatusColumnKey =
  | 'employee'
  | 'department'
  | 'location'
  | 'jobTitle'
  | 'clockInTime'
  | 'assignedShift'
  | 'delay';

export type StatusColumn = {
  key: StatusColumnKey;
  label: string;
};

type TranslateFn = (key: string) => string;
type PageValue = number | ((prev: number) => number);

const defaultPageSize = 10;
const defaultPage = 1;

function getCommonColumns(t: TranslateFn): StatusColumn[] {
  return [
    { key: 'employee', label: t('table.employee') },
    { key: 'department', label: t('table.department') },
    { key: 'location', label: t('table.location') },
    { key: 'jobTitle', label: t('table.jobTitle') },
    { key: 'clockInTime', label: t('table.clockInTime') },
  ];
}

export function getStatusColumnValue(employee: TeamSummaryEmployee, key: StatusColumnKey) {
  switch (key) {
    case 'employee':
      return getTeamEmployeeName(employee);
    case 'department':
      return getEmployeeDepartment(employee);
    case 'location':
      return getTeamEmployeeLocation(employee);
    case 'jobTitle':
      return getEmployeeJobTitle(employee);
    case 'clockInTime':
      return getEmployeeClockInTime(employee);
    case 'assignedShift':
      return getEmployeeAssignedShift(employee);
    case 'delay':
      return getEmployeeDelay(employee);
    default:
      return '-';
  }
}

function downloadCsv(rows: TeamSummaryEmployee[], title: string, columns: StatusColumn[]) {
  const header = columns.map((column) => column.label);
  const csvRows = rows.map((employee) => columns.map((column) => getStatusColumnValue(employee, column.key)));

  const csvContent = [header, ...csvRows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title.toLowerCase().replace(/\s+/g, '-')}-employees.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

type UseStatusEmployeesModalViewParams = {
  isOpen: boolean;
  title: string;
  statusId?: string;
  employees: TeamSummaryEmployee[];
  onClose: () => void;
};

export function useStatusEmployeesModalView({
  isOpen,
  title,
  statusId,
  employees,
  onClose,
}: UseStatusEmployeesModalViewParams) {
  const t = useTranslations();
  const stateKey = `${isOpen ? 'open' : 'closed'}:${title}:${statusId ?? ''}`;
  const [viewState, setViewState] = useState(() => ({
    stateKey,
    searchTerm: '',
    pageSize: defaultPageSize,
    page: defaultPage,
  }));

  const isStaleState = viewState.stateKey !== stateKey;
  const searchTerm = isStaleState ? '' : viewState.searchTerm;
  const pageSize = isStaleState ? defaultPageSize : viewState.pageSize;
  const page = isStaleState ? defaultPage : viewState.page;

  useEscapeKey(isOpen, onClose);

  const setSearchTerm = (value: string) => {
    setViewState((prev) => ({
      stateKey,
      searchTerm: value,
      pageSize: prev.stateKey === stateKey ? prev.pageSize : defaultPageSize,
      page: defaultPage,
    }));
  };

  const setPageSize = (value: number) => {
    setViewState((prev) => ({
      stateKey,
      searchTerm: prev.stateKey === stateKey ? prev.searchTerm : '',
      pageSize: value,
      page: defaultPage,
    }));
  };

  const setPage = (value: PageValue) => {
    setViewState((prev) => {
      const currentPage = prev.stateKey === stateKey ? prev.page : defaultPage;

      return {
        stateKey,
        searchTerm: prev.stateKey === stateKey ? prev.searchTerm : '',
        pageSize: prev.stateKey === stateKey ? prev.pageSize : defaultPageSize,
        page: typeof value === 'function' ? value(currentPage) : value,
      };
    });
  };

  const isOnTimeEmployees = statusId === 'on-time';

  const columns = useMemo<StatusColumn[]>(() => {
    const commonColumns = getCommonColumns(t);

    if (isOnTimeEmployees) {
      return commonColumns;
    }

    return [
      ...commonColumns,
      { key: 'assignedShift', label: t('table.assignedShift') },
      { key: 'delay', label: t('table.delay') },
    ];
  }, [isOnTimeEmployees, t]);

  const filteredEmployees = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return employees;

    return employees.filter((employee) => {
      const haystack = columns
        .map((column) => getStatusColumnValue(employee, column.key))
        .join(' ')
        .toLowerCase();

      return haystack.includes(search);
    });
  }, [columns, employees, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedEmployees = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, pageSize, safePage]);

  const handleExport = () => {
    downloadCsv(filteredEmployees, title, columns);
  };

  return {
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
  };
}