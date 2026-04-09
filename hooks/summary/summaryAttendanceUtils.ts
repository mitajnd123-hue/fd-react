/**
 * Summary attendance navigation utilities
 * Handles employee matching, storage persistence, and React Query cache priming
 */

import { type QueryClient } from '@tanstack/react-query';
import { isEncryptionEnabled, decryptIfEnabled } from '@/utils/enAndDecUtils';
import { encryptPayload } from '@/utils/encryption';
import { getAccessToken } from '@/utils/auth';
import { type AttendanceEmployee } from '@/utils/employeeDataTransformUtils';

// Constants
export const ATTENDANCE_EMPLOYEE_KEY = 'attendance_selected_employee';
export const ATTENDANCE_CAN_VIEW_DROPDOWN_KEY = 'attendance_can_view_dropdown';
export const ATTENDANCE_ORG_QUERY_KEY = 'attendance-org-employee-list';
export const ATTENDANCE_EMPLOYEE_QUERY_KEY = ['summary-attendance-org-employees'] as const;

/**
 * Get authorization header
 */
export const getHeader = () => {
  const token = getAccessToken() || '';
  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  };
};

/**
 * Find employee by matching candidate IDs (direct match → numeric match → name match)
 */
export const findEmployeeByCandidates = (
  employees: AttendanceEmployee[],
  candidateIds: string[],
  employeeName: string
): AttendanceEmployee | undefined => {
  console.log('🔎 findEmployeeByCandidates called with:', { 
    employeeCount: employees.length, 
    candidateIds, 
    employeeName 
  });
  
  if (employees.length === 0 || candidateIds.length === 0) {
    return undefined;
  }

  const normalizedCandidates = candidateIds.map((id) => id.trim());
  const numericCandidates = normalizedCandidates
    .map((id) => {
      const parsed = parseInt(id, 10);
      return Number.isNaN(parsed) ? null : parsed;
    })
    .filter((value): value is number => value !== null);

  // Direct match
  const directMatch = employees.find((orgEmployee) =>
    normalizedCandidates.includes(orgEmployee.id.trim())
  );
  if (directMatch) {
    return directMatch;
  }

  // Numeric match
  const numericMatch = employees.find((orgEmployee) => {
    const orgIdNumeric = parseInt(orgEmployee.id, 10);
    return !Number.isNaN(orgIdNumeric) && numericCandidates.includes(orgIdNumeric);
  });
  if (numericMatch) {
    return numericMatch;
  }

  // Name match
  const normalizedName = employeeName.trim().toLowerCase();
  if (!normalizedName) {
    return undefined;
  }

  const nameMatch = employees.find((orgEmployee) => orgEmployee.name.trim().toLowerCase() === normalizedName);
  if (nameMatch) {
    return nameMatch;
  }
  
  return undefined;
};

/**
 * Save selected employee to localStorage with encryption if enabled
 */
export const saveSelectedEmployee = (employee: AttendanceEmployee) => {
  if (typeof window === 'undefined') {
    return;
  }

  const payload = isEncryptionEnabled() ? encryptPayload(employee) : JSON.stringify(employee);
  
  localStorage.setItem(ATTENDANCE_EMPLOYEE_KEY, payload);
  localStorage.setItem(ATTENDANCE_CAN_VIEW_DROPDOWN_KEY, 'true');
};

/**
 * Prime React Query cache with selected employee data
 */
export const primeAttendanceBootstrap = (queryClient: QueryClient, employee: AttendanceEmployee) => {
  const data = { employees: [employee], canViewDropdown: true };
  
  queryClient.setQueryData([ATTENDANCE_ORG_QUERY_KEY, true], data);
  queryClient.setQueryData([ATTENDANCE_ORG_QUERY_KEY, false], data);
  queryClient.setQueryData([ATTENDANCE_ORG_QUERY_KEY, undefined], data);
  
};

/**
 * Re-apply selection after route transition with delays to survive lifecycle clears
 */
export const persistSelectionAfterNavigation = (
  employee: AttendanceEmployee,
  setSelectedEmployee: (employee: AttendanceEmployee) => void,
  queryClient: QueryClient
) => {
  if (typeof window === 'undefined') {
    return;
  }

  [200, 700].forEach((delayMs) => {
    window.setTimeout(() => {
      setSelectedEmployee(employee);
      saveSelectedEmployee(employee);
      primeAttendanceBootstrap(queryClient, employee);
    }, delayMs);
  });
};

/**
 * Deduplicate employees by ID
 */
export const deduplicateEmployees = (employees: AttendanceEmployee[]): AttendanceEmployee[] => {
  const uniqueMap = new Map<string, AttendanceEmployee>();
  employees.forEach((employee) => {
    if (!uniqueMap.has(employee.id)) {
      uniqueMap.set(employee.id, employee);
    }
  });
  return Array.from(uniqueMap.values());
};
