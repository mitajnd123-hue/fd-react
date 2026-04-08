export interface Employee {
    id: string;
    name: string;
}

export interface AttendanceOrgListData {
    employees: Employee[];
    canViewDropdown: boolean;
}
