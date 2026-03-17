import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";


const FETCH_ORG_EMPLOYEE_LIST = API_ENDPOINTS.ATTENDANCE_ORG.FETCH_ORG_EMPLOYEE_LIST;
const FETCH_ORG_EMPLOYEE_DETAIL = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEE_DETAIL;

const getHeader = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        }
    };
};
// Employee type definition
export interface Employee {
    id: string;
    name: string;
}

export interface EmployeeDetailData {
    [key: string]: unknown;
}

export interface AttendanceOrgListData {
    employees: Employee[];
    canViewDropdown: boolean;
}

const normalizeMonth = (month?: string | null): string | undefined => {
    if (!month) return undefined;
    const value = String(month).trim();
    if (!value) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.slice(0, 7) : value;
};

const getEmployeeName = (item: any): string => {
    if (typeof item === "string" || typeof item === "number") {
        return String(item).trim();
    }

    const fullName = [item?.emp_firstname, item?.emp_middle_name, item?.emp_lastname]
        .filter(Boolean)
        .join(" ")
        .trim();

    return String(
        item?.name ??
        item?.emp_name ??
        item?.employee_name ??
        item?.employeeName ??
        fullName ??
        ""
    ).trim();
};

const getEmployeeId = (item: any, fallback: string | number): string => {
    return String(
        item?.employee_id ??
        item?.emp_number ??
        item?.empId ??
        item?.id ??
        fallback
    ).trim();
};

// Utility function to convert various payload formats to a list of employees with id
const toEmployeeList = (payload: unknown): Employee[] => {
    if (Array.isArray(payload)) {
        return payload
            .map((item, index) => ({
                id: getEmployeeId(item, index),
                name: getEmployeeName(item),
            }))
            .filter((emp) => emp.name && emp.id);
    }

    if (payload && typeof payload === "object") {
        return Object.entries(payload as Record<string, any>)
        .filter(([key, value]) => {
            const keyText = String(key).trim();
            const isObjectValue = value !== null && typeof value === "object";
            const isNumericKeyNamePair = typeof value === "string" && /^\d+$/.test(keyText);

            // Exclude scalar metadata like total_accessible_employees from employee conversion.
            return isObjectValue || isNumericKeyNamePair;
        })
        .map(([key, value]) => ({
            id: getEmployeeId(value, key),
            name: getEmployeeName(value),
        }))
        .filter((emp) => emp.name && emp.id);
    }

    return [];
};

// Utility functions for employee initials and avatar colors
export const getInitials = (name: string): string => {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("");
};

export const getAvatarColor = (name: string): string => {
    const colors = ["primary", "success", "danger", "warning", "info", "secondary"];
    const charCode = name.charCodeAt(0);
    return colors[charCode % colors.length];
};

// Custom hook to fetch organization employees for attendance
export const useAttendanceOrg = () => {
    return useQuery<AttendanceOrgListData>({
        queryKey: ["attendance-org-employee-list"],
        queryFn: async (): Promise<AttendanceOrgListData> => {
            const response = await fetch(FETCH_ORG_EMPLOYEE_LIST, {
                method: "GET",
                ...getHeader(),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch organization employees");
            }

            const result = await response.json();
            const encryptedOrRaw = result?.data?.data ?? result?.data ?? result;
            const rawData = decryptIfEnabled(encryptedOrRaw as unknown);
            
            const rawDataObj =
                rawData && typeof rawData === "object"
                    ? (rawData as Record<string, unknown>)
                    : null;

            const hasDropdownFlag =
                typeof rawDataObj?.can_view_dropdown === "boolean" ||
                typeof rawDataObj?.canViewDropdown === "boolean";

            const canViewDropdown = hasDropdownFlag
                ? Boolean(rawDataObj?.can_view_dropdown ?? rawDataObj?.canViewDropdown)
                : false;

            const explicitEmployeeList =
                (Array.isArray(rawDataObj?.employee_list) && rawDataObj.employee_list) ||
                (rawDataObj?.employee_list && typeof rawDataObj.employee_list === "object" && rawDataObj.employee_list);

            // Support multiple backend shapes: array, { employees: [] }, { data: [] }, etc.
            const listPayload =
                explicitEmployeeList ||
                (Array.isArray(rawData) && rawData) ||
                (Array.isArray(rawDataObj?.employees) && rawDataObj.employees) ||
                (rawDataObj?.employees && typeof rawDataObj.employees === "object" && rawDataObj.employees) ||
                (Array.isArray(rawDataObj?.employeeList) && rawDataObj.employeeList) ||
                (rawDataObj?.employeeList && typeof rawDataObj.employeeList === "object" && rawDataObj.employeeList) ||
                (Array.isArray(rawDataObj?.rows) && rawDataObj.rows) ||
                (Array.isArray(rawDataObj?.data) && rawDataObj.data) ||
                (rawDataObj?.data && typeof rawDataObj.data === "object" && rawDataObj.data) ||
                rawData;

            const employeeList = toEmployeeList(listPayload);

            if (employeeList.length === 0 && process.env.NODE_ENV !== "production") {
                console.debug("[useAttendanceOrg] Empty employee list after parse", {
                    result,
                    rawData,
                    listPayload,
                });
            }
            // Deduplicate by id (safer than name)
            const uniqueMap = new Map<string, Employee>();
            employeeList.forEach((emp) => {
                if (!uniqueMap.has(emp.id)) {
                    uniqueMap.set(emp.id, emp);
                }
            });
            return {
                employees: canViewDropdown ? Array.from(uniqueMap.values()) : [],
                canViewDropdown,
            };
        },
        staleTime: 1000 * 60,
        retry: 1,
    });
};


/**
 * Fetches detailed information for a single employee.
 * Kept in this file to maintain a single attendance-org hook module.
 */
export const useEmployeeDetail = (employeeNumber: string | null, month?: string) => {
    const normalizedMonth = normalizeMonth(month);

    return useQuery({
        queryKey: ["attendance-org-employee-detail", employeeNumber, normalizedMonth],
        queryFn: async (): Promise<EmployeeDetailData> => {
            const response = await fetch(FETCH_ORG_EMPLOYEE_DETAIL, {
                method: "POST",
                ...getHeader(),
                body: JSON.stringify({
                    empId: employeeNumber,
                    month: normalizedMonth,
                }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err?.message || "Failed to fetch employee details");
            }

            const result = await response.json();

            // Keep full payload from data because manager/work logs are siblings of employee.
            const payload = decryptIfEnabled(
                (result?.data?.data ?? result?.data ?? result) as unknown
            ) as Record<string, any>;

            const employee = (payload?.employee ?? payload) as Record<string, any>;

            // Flatten employee fields for existing UI bindings and keep manager accessible.
            return {
                ...employee,
                manager: payload?.manager ?? employee?.manager,
                attendanceSummary: payload?.attendanceSummary ?? payload?.attendance_summary,
                // daySummary: payload?.daySummary,
                attendanceLogs: payload?.attendanceLogs,
                // decoratedLogs: payload?.decoratedLogs,
                status : payload?.status ?? employee?.status,
            } as EmployeeDetailData;
        },
        enabled: !!employeeNumber,
        staleTime: 1000 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
        retry: 1,
    });
};