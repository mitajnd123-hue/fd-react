
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { usePathname, useRouter } from "next/navigation";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";
import type { Employee, AttendanceOrgListData } from "./interface/attendanceOrgListInterface";
import { getAccessToken } from "@/utils/auth";

const FETCH_ORG_EMPLOYEE_LIST = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEES;
const ATTENDANCE_CAN_VIEW_DROPDOWN_KEY = "attendance_can_view_dropdown";
const ATTENDANCE_SELECTED_EMPLOYEE_KEY = "attendance_selected_employee";
const isClient = typeof window !== "undefined";

const isOrgAttendancePath = (pathname: string | null): boolean => {
    if (!pathname) return false;
    const normalized = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    return normalized === "/org/attendance" || normalized.endsWith("/org/attendance");
};

const parseStoredSelectedEmployee = (raw: string): Employee | undefined => {
    const parsed = decryptIfEnabled(raw);
    if (typeof parsed === "string") {
        return JSON.parse(parsed) as Employee;
    }
    return parsed as Employee;
};

const getInitialDataFromSelectedEmployee = (): AttendanceOrgListData | undefined => {
    if (!isClient) return undefined;
    try {
        const raw = localStorage.getItem(ATTENDANCE_SELECTED_EMPLOYEE_KEY);
        if (!raw) return undefined;
        const emp = parseStoredSelectedEmployee(raw);
        if (!emp?.id || !emp?.name) return undefined;
        return { employees: [emp], canViewDropdown: true };
    } catch {
        return undefined;
    }
};

const getStoredCanViewDropdown = (): boolean | undefined => {
    if (!isClient) return undefined;
    try {
        const value = localStorage.getItem(ATTENDANCE_CAN_VIEW_DROPDOWN_KEY);
        if (value === "true") return true;
        if (value === "false") return false;
    } catch {
        // Ignore storage errors in SSR or restricted environments
    }
    return undefined;
};

const getHeader = () => {
    const token = getAccessToken() || "";
    return {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    };
};

const extractEmployee = (item: unknown): Employee => {
    if (typeof item === "string" || typeof item === "number") {
        return { id: "", name: String(item).trim() };
    }

    if (!item || typeof item !== "object") return { id: "", name: "" };

    const row = item as Record<string, unknown>;
    const id = String(row.employee_id ?? row.id ?? "").trim();
    const name = String(row.employee_name ?? row.name ?? "").trim();
    return { id, name };
};

// Utility function to convert various payload formats into a standardized Employee array
const toEmployeeList = (payload: unknown): Employee[] => {
    if (Array.isArray(payload)) {
        return payload.map(extractEmployee).filter((e) => e.id && e.name);
    }

    if (!payload || typeof payload !== "object") return [];

    const entries = Object.entries(payload as Record<string, unknown>);
    const results: Employee[] = [];
    for (const [key, value] of entries) {
        const keyText = String(key).trim();
        if ((typeof value === "string" || typeof value === "number") && /^\d+$/.test(keyText)) {
            const name = String(value).trim();
            if (keyText && name) results.push({ id: keyText, name });
            continue;
        }

        if (value && typeof value === "object") {
            const emp = extractEmployee(value);
            if (emp.id && emp.name) results.push(emp);
        }
    }
    return results;
};

export const getInitials = (name: string): string =>
    String(name || "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");

// Utility function to assign a consistent avatar color based on the employee's name
export const getAvatarColor = (name: string): string => {
    const colors = ["primary", "success", "danger", "warning", "info", "secondary"];
    const code = (String(name || "")[0] || "").charCodeAt(0) || 0;
    return colors[code % colors.length];
};

// Utility function to recursively unwrap nested data envelopes, with a max depth to prevent infinite loops
const unwrapDataEnvelope = (input: unknown, maxDepth = 4): unknown => {
    let current: unknown = input;
    let depth = maxDepth;
    while (depth > 0 && current && typeof current === "object") {
        const rec = current as Record<string, unknown>;
        if (typeof rec.data === "undefined") break;
        current = rec.data;
        depth -= 1;
    }
    return current;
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

            const json = await response.json();
            const rawPayload = unwrapDataEnvelope(json);
            const rawData = decryptIfEnabled(rawPayload);

            const rawDataObj =
                rawData && typeof rawData === "object"
                    ? (rawData as Record<string, unknown>)
                    : undefined;

            const listPayload =
                (Array.isArray(rawDataObj?.employee_list) && rawDataObj.employee_list) ||
                (rawDataObj?.employee_list && typeof rawDataObj.employee_list === "object" && rawDataObj.employee_list) ||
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

            const uniqueMap = new Map<string, Employee>();
            employeeList.forEach((emp) => {
                if (!uniqueMap.has(emp.id)) {
                    uniqueMap.set(emp.id, emp);
                }
            });

            return {
                employees: canFetchEmployeeList ? Array.from(uniqueMap.values()) : [],
                canViewDropdown: canFetchEmployeeList,
            };
        },
        // Show selected employee instantly on page refresh using the existing storage key
        initialData: getInitialDataFromSelectedEmployee,
        initialDataUpdatedAt: 0,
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
    const isAttendancePage = isOrgAttendancePath(pathname);

    useEffect(() => {
        // Avoid clearing storage while route is still resolving during initial hydration.
        if (pathname === null) {
            return;
        }

        if (isAttendancePage) {
            initializeSelectedEmployee();
        } else {
            clearSelectedEmployee();
            setQuery("");
            setIsOpen(false);
        }
    }, [pathname, isAttendancePage, initializeSelectedEmployee, clearSelectedEmployee]);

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
        router.push('/org/attendance');
    };

    const buttonLabel = selectedEmployee?.name ?? "Search Employee";
    const shouldHideDropdown = canViewDropdownFromStorage === false;

    return {
        query, setQuery, isOpen, setIsOpen, isLoading, isError, filteredEmployees, selectedEmployee, handleEmployeeSelect, buttonLabel, shouldHideDropdown,
    };
};
