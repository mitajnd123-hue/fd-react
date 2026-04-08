'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { getTeamEmployeeName, type TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';
import { useAttendanceEmployeeStore } from '@/stores/useAttendanceEmployeeStore';
import { toEmployeeList, unwrapDataEnvelope, type AttendanceEmployee } from '@/utils/employeeDataTransformUtils';
import {
  ATTENDANCE_EMPLOYEE_QUERY_KEY,
  ATTENDANCE_ORG_QUERY_KEY,
  getHeader,
  findEmployeeByCandidates,
  saveSelectedEmployee,
  primeAttendanceBootstrap,
  persistSelectionAfterNavigation,
  deduplicateEmployees,
} from './summaryAttendanceUtils';

export function useSummaryAttendanceNavigation() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setSelectedEmployee = useAttendanceEmployeeStore((state) => state.setSelectedEmployee);

  const { data, refetch } = useQuery({
    queryKey: ATTENDANCE_EMPLOYEE_QUERY_KEY,
    queryFn: async (): Promise<AttendanceEmployee[]> => {
      const response = await fetch(API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEES, {
        method: 'GET',
        ...getHeader(),
      });

      if (!response.ok) {
        return [];
      }

      const json = await response.json();
      const rawPayload = unwrapDataEnvelope(json);
      const rawData = decryptIfEnabled(rawPayload as unknown);

      const rawDataObj =
        rawData && typeof rawData === 'object'
          ? (rawData as Record<string, unknown>)
          : undefined;

      const explicitEmployeeList =
        (Array.isArray(rawDataObj?.employee_list) && rawDataObj.employee_list) ||
        (rawDataObj?.employee_list && typeof rawDataObj.employee_list === 'object' && rawDataObj.employee_list);

      const listPayload =
        explicitEmployeeList ||
        (Array.isArray(rawData) && rawData) ||
        (Array.isArray(rawDataObj?.employees) && rawDataObj.employees) ||
        (rawDataObj?.employees && typeof rawDataObj.employees === 'object' && rawDataObj.employees) ||
        (Array.isArray(rawDataObj?.employeeList) && rawDataObj.employeeList) ||
        (rawDataObj?.employeeList && typeof rawDataObj.employeeList === 'object' && rawDataObj.employeeList) ||
        (Array.isArray(rawDataObj?.rows) && rawDataObj.rows) ||
        (Array.isArray(rawDataObj?.data) && rawDataObj.data) ||
        (rawDataObj?.data && typeof rawDataObj.data === 'object' && rawDataObj.data) ||
        rawData;

      const employees = toEmployeeList(listPayload);
      const uniqueMap = new Map<string, AttendanceEmployee>();
      employees.forEach((employee) => {
        if (!uniqueMap.has(employee.id)) {
          uniqueMap.set(employee.id, employee);
        }
      });

      return Array.from(uniqueMap.values());
    },
    staleTime: 1000 * 60,
    retry: 1,
  });

  const orgEmployees = useMemo(() => data ?? [], [data]);

  const openAttendanceForEmployee = useCallback(async (employee: TeamSummaryEmployee) => {
    const candidateIds = [employee.employee_id, employee.emp_id, employee.id, employee.emp_number]
      .map((value) => String(value ?? '').trim())
      .filter((value) => value.length > 0);

    if (candidateIds.length === 0) return;

    const employeeName = getTeamEmployeeName(employee);

    let selectedEmployee = findEmployeeByCandidates(orgEmployees, candidateIds, employeeName);

    if (!selectedEmployee) {
      const refreshed = await refetch();
      const refreshedEmployees = refreshed.data ?? [];
      selectedEmployee = findEmployeeByCandidates(refreshedEmployees, candidateIds, employeeName);
    }

    if (!selectedEmployee) {
      const fallbackId =
        String(employee.emp_number ?? '').trim() ||
        String(employee.employee_id ?? '').trim() ||
        String(employee.emp_id ?? '').trim() ||
        String(employee.id ?? '').trim() ||
        candidateIds[0];

      selectedEmployee = {
        id: fallbackId,
        name: employeeName,
      };
    }

    setSelectedEmployee(selectedEmployee);
    saveSelectedEmployee(selectedEmployee);
    primeAttendanceBootstrap(queryClient, selectedEmployee);
    router.push('/org/attendance');
    persistSelectionAfterNavigation(selectedEmployee, setSelectedEmployee, queryClient);
  }, [orgEmployees, queryClient, refetch, router, setSelectedEmployee]);

  return { openAttendanceForEmployee };
}
