/**
 * Attendance Permission Hook
 * Checks access controls for viewing other employees' attendance data
 */

import { useAttendanceOrg } from "./useEmployeeList";

/**
 * Hook to check if current user can view other employees' attendance
 * Returns permission flag based on user's role/access level (manager/admin only)
 */
export const useCanViewEmployeeAttendance = () => {
    const { data: orgData } = useAttendanceOrg();
    
    return {
        canViewDropdown: orgData?.canViewDropdown ?? false,
    };
};
