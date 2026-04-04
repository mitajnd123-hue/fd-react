import { create } from "zustand";
import { type Employee } from "@/hooks/attendance/interface/attendanceOrgInterface";

interface AttendanceEmployeeState {
  /** The employee selected from the navbar Search Employee dropdown */
  selectedEmployee: Employee | null;
  /** Set / change the selected employee */
  setSelectedEmployee: (employee: Employee) => void;
  /** Clear the selection */
  clearSelectedEmployee: () => void;
}

/**
 * Shared store so the navbar SearchEmployee component and
 * the Attendance page can communicate without prop drilling.
 */
export const useAttendanceEmployeeStore = create<AttendanceEmployeeState>(
  (set) => ({
    selectedEmployee: null,
    setSelectedEmployee: (employee) => set({ selectedEmployee: employee }),
    clearSelectedEmployee: () => set({ selectedEmployee: null }),
  })
);
