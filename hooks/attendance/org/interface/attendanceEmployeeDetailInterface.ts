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
    displayStatusClass: string;
    displayBusinessUnit: string;
    displayDepartment: string;
    displayReportingManager: string;
    displayProfilePhoto: string;
    displayManagerPhoto: string;
    profileInitials: string;
}

export interface UserDetailTab {
    key: string;
    label: string;
}
