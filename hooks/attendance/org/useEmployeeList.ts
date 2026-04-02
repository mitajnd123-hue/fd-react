
import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";

import { getAccessToken } from "@/utils/auth";

const FETCH_ORG_EMPLOYEE_LIST = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEES;

const ATTENDANCE_CAN_VIEW_DROPDOWN_KEY = "attendance_can_view_dropdown";

const getStoredCanViewDropdown = (): boolean | null => {
    if (typeof window === "undefined") {
        return null;
    }

    const value = localStorage.getItem(ATTENDANCE_CAN_VIEW_DROPDOWN_KEY);
    if (value === "true") return true;
    if (value === "false") return false;
    return null;
};

/**
 * Fetches and manages the list of employees for the attendance organization.
 * Handles search query, dropdown visibility, and selection state.
 */
export interface Employee {
    id: string;
    name: string;
}

export interface AttendanceOrgListData {
    employees: Employee[];
    canViewDropdown: boolean;
}

const getHeader = () => {
    const token = getAccessToken() || "";
    return {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    };
};

// Utility function to extract employee info from various payload structures
const extractEmployee = (item: unknown): Employee => {
    if (typeof item === "string" || typeof item === "number") {
        return { id: "", name: String(item).trim() };
    }

    if (!item || typeof item !== "object") {
        return { id: "", name: "" };
    }

    const row = item as Record<string, unknown>;

    return {
        id: String(row.employee_id ?? row.id ?? "").trim(),
        name: String(row.employee_name ?? row.name ?? "").trim(),
    };
};

// Utility function to convert various payload formats into a standardized Employee array
const toEmployeeList = (payload: unknown): Employee[] => {
    if (Array.isArray(payload)) {
        return payload
            .map((item) => extractEmployee(item))
            .filter((emp) => emp.name && emp.id);
    }

    if (payload && typeof payload === "object") {
        return Object.entries(payload as Record<string, unknown>)
            .map(([key, value]) => {
                const keyText = String(key).trim();
                const isObjectValue = value !== null && typeof value === "object";
                const isNumericKeyNamePair =
                    (typeof value === "string" || typeof value === "number") && /^\d+$/.test(keyText);

                if (isNumericKeyNamePair) {
                    return { id: keyText, name: String(value).trim() };
                }

                if (isObjectValue) {
                    return extractEmployee(value);
                }

                return { id: "", name: "" };
            })
            .filter((emp) => emp.name && emp.id);
    }
    return [];
};

export const getInitials = (name: string): string => {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("");
};

// Utility function to assign a consistent avatar color based on the employee's name
export const getAvatarColor = (name: string): string => {
    const colors = ["primary", "success", "danger", "warning", "info", "secondary"];
    const charCode = name.charCodeAt(0);
    return colors[charCode % colors.length];
};

// Utility function to recursively unwrap nested data envelopes, with a max depth to prevent infinite loops
const unwrapDataEnvelope = (input: unknown, maxDepth = 4): unknown => {
    if (maxDepth <= 0 || !input || typeof input !== "object") {
        return input;
    }

    const record = input as Record<string, unknown>;
    if (typeof record.data === "undefined") {
        return input;
    }

    return unwrapDataEnvelope(record.data, maxDepth - 1);
};

// Fetch organization employee list only when login permission does not explicitly deny it
// and when the user has opened the search dropdown (isOpen = true)
export const useAttendanceOrg = (isOpen: boolean = false) => {
    const storedCanViewDropdown = getStoredCanViewDropdown();
    const canFetchEmployeeList = storedCanViewDropdown !== false;

    return useQuery<AttendanceOrgListData>({
        queryKey: ["attendance-org-employee-list", storedCanViewDropdown],
        queryFn: async (): Promise<AttendanceOrgListData> => {
            const response = await fetch(FETCH_ORG_EMPLOYEE_LIST, {
                method: "GET",
                ...getHeader(),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch organization employees");
            }

            const result = await response.json();
            const rawPayload = unwrapDataEnvelope(result);
            const rawData = decryptIfEnabled(rawPayload as unknown);

            const rawDataObj =
                rawData && typeof rawData === "object"
                    ? (rawData as Record<string, unknown>)
                    : null;

            const explicitEmployeeList =
                (Array.isArray(rawDataObj?.employee_list) && rawDataObj.employee_list) ||
                (rawDataObj?.employee_list && typeof rawDataObj.employee_list === "object" && rawDataObj.employee_list);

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

            const canViewDropdown = storedCanViewDropdown !== false;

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
        enabled: canFetchEmployeeList && isOpen,
        staleTime: 1000 * 60,
        retry: 1,
    });
};

// Hook to manage employee search and selection state for the attendance organization, with dropdown visibility control based on permissions
export const useAttendanceEmployeeSearch = () => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const canViewDropdownFromStorage = getStoredCanViewDropdown();

    // Pass isOpen to useAttendanceOrg so API only loads when dropdown is opened
    const { data, isLoading, isError } = useAttendanceOrg(isOpen);
    const employees = useMemo(() => data?.employees ?? [], [data?.employees]);

    const { selectedEmployee, setSelectedEmployee, clearSelectedEmployee, initializeSelectedEmployee } = useAttendanceEmployeeStore();
    const router = useRouter();
    const pathname = usePathname();
    // Only treat exact /org/attendance as the attendance page
    const isAttendancePage = pathname === '/org/attendance';

    useEffect(() => {
        if (isAttendancePage) {
            initializeSelectedEmployee();
        } else {
            clearSelectedEmployee();
            setQuery("");
            setIsOpen(false);
            // Only clear from localStorage if leaving /org/attendance
            if (typeof window !== 'undefined') {
                localStorage.removeItem('attendance_selected_employee');
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    const filteredEmployees = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
            return employees;
        }

        return employees.filter((employee) =>
            employee.name.toLowerCase().includes(normalizedQuery)
        );
    }, [employees, query]);

    const handleEmployeeSelect = (employee: Employee) => {
        setSelectedEmployee(employee);
        setIsOpen(false);
        setQuery("");
        // Redirect to /org/attendance (no empId in URL)
        router.push('/org/attendance');
    };

    const buttonLabel = selectedEmployee?.name ?? "Search Employee";
    const shouldHideDropdown = canViewDropdownFromStorage === false;

    return {
        query, setQuery, isOpen, setIsOpen, isLoading, isError, filteredEmployees, selectedEmployee, handleEmployeeSelect, buttonLabel, shouldHideDropdown,
    };
};
