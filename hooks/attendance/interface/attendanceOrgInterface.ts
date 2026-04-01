export interface Employee {
    id: string;
    name: string;
}
export interface EmployeeDetailData {
    [key: string]: unknown;
}

export interface EmployeeDetailViewModel {
    displayName: string;
    displayId: string;
    displayDesignation: string;
    displayEmail: string;
    displayLocation: string;
    displayStatus: string;
    displayBusinessUnit: string;
    displayDepartment: string;
    displayReportingManager: string;
    displayProfilePhoto: string;
    profileInitials: string;
}

export interface AttendanceOrgListData {
    employees: Employee[];
    canViewDropdown: boolean;
}
export interface UserDetailTab {
    key: string;
    label: string;
}

export interface UserDetailProps {
    activeTab: string;
    onTabChange?: (tab: string) => void;
    employeeDetail?: EmployeeDetailData;
    employeeName: string;
    employeeId: string;
    isLoading?: boolean;
    error?: Error | null;
}