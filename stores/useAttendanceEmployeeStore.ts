
import { create } from "zustand";
import { type Employee } from "@/hooks/attendance/org/interface/attendanceOrgListInterface";
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';


interface AttendanceEmployeeState {
  /** The employee selected from the navbar Search Employee dropdown */
  selectedEmployee: Employee | null;
  /** Set / change the selected employee */
  setSelectedEmployee: (employee: Employee) => void;
  /** Clear the selection */
  clearSelectedEmployee: () => void;
  /** Initialize from localStorage */
  initializeSelectedEmployee: () => void;
}

const ATTENDANCE_EMPLOYEE_KEY = 'attendance_selected_employee';

function saveEmployeeToStorage(employee: Employee | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!employee) {
      localStorage.removeItem(ATTENDANCE_EMPLOYEE_KEY);
      return;
    }
    const payload = isEncryptionEnabled()
      ? encryptPayload(employee)
      : JSON.stringify(employee);
    localStorage.setItem(ATTENDANCE_EMPLOYEE_KEY, payload);
  } catch (error) {
    console.error('Failed to save selected employee:', error);
  }
}

function loadEmployeeFromStorage(): Employee | null {
  if (typeof window === 'undefined') return null;
  try {
    const storedValue = localStorage.getItem(ATTENDANCE_EMPLOYEE_KEY);
    if (!storedValue) return null;
    const parsed = isEncryptionEnabled()
      ? decryptPayload<Employee>(storedValue)
      : (JSON.parse(storedValue) as Employee);
    if (!parsed?.id) return null;
    return parsed;
  } catch (error) {
    console.error('Failed to load selected employee:', error);
    return null;
  }
}


/**
 * Shared store so the navbar SearchEmployee component and
 * the Attendance page can communicate without prop drilling.
 * Now persists selection in localStorage (encrypted if enabled).
 */
export const useAttendanceEmployeeStore = create<AttendanceEmployeeState>((set) => ({
  selectedEmployee: null,
  setSelectedEmployee: (employee) => {
    saveEmployeeToStorage(employee);
    set({ selectedEmployee: employee });
  },
  clearSelectedEmployee: () => {
    saveEmployeeToStorage(null);
    set({ selectedEmployee: null });
  },
  initializeSelectedEmployee: () => {
    const employee = loadEmployeeFromStorage();
    set({ selectedEmployee: employee });
  },
}));
