import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";

const FETCH_ORG_EMPLOYEE_LIST = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEES;
const FETCH_ORG_EMPLOYEE_DETAIL = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEE_DETAIL;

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
    displayManagerPhoto: string;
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

const getHeader = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        }
    };
};

export const USER_DETAIL_TABS: ReadonlyArray<UserDetailTab> = [
    { key: "profile", label: "Profile" },
    { key: "job", label: "Job" },
    { key: "document", label: "Document" },
    { key: "appraisal", label: "Appraisal" },
    { key: "attendance", label: "Attendance" },
    { key: "performance", label: "Performance" },
];

//  start employee list get employee name/id from various possible payload shapes and keys, with graceful fallback.
const getEmployeeName = (item: any): string => {
    if (typeof item === "string" || typeof item === "number") {
        return String(item).trim();
    }

    if (!item || typeof item !== "object") {
        return "";
    }

    return String(
        item.employee_name ??
        item.name ??
        ""
    ).trim();
};

const getEmployeeId = (item: any): string => {
    if (!item || typeof item !== "object") {
        return "";
    }

    return String(
        item.employee_id ??
        item.id ??
        ""
    ).trim();
};

const toEmployeeList = (payload: unknown): Employee[] => {
    if (Array.isArray(payload)) {
        // Array mode: parse only canonical keys from API payload.
        return payload
            .map((item) => ({
                id: getEmployeeId(item),
                name: getEmployeeName(item),
            }))
            .filter((emp) => emp.name && emp.id);
    }

    if (payload && typeof payload === "object") {
        return Object.entries(payload as Record<string, any>)
            .map(([key, value]) => {
                const keyText = String(key).trim();
                const isObjectValue = value !== null && typeof value === "object";
                const isNumericKeyNamePair =
                    (typeof value === "string" || typeof value === "number") && /^\d+$/.test(keyText);

                if (isNumericKeyNamePair) {
                    // Supports payload shape like: { "123": "John" }
                    return { id: keyText, name: String(value).trim() };
                }

                if (isObjectValue) {
                    return {
                        id: getEmployeeId(value),
                        name: getEmployeeName(value),
                    };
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

export const getAvatarColor = (name: string): string => {
    const colors = ["primary", "success", "danger", "warning", "info", "secondary"];
    const charCode = name.charCodeAt(0);
    return colors[charCode % colors.length];
};

const unwrapDataEnvelope = (input: unknown): unknown => {
    // Handles nested wrappers like { data: { data: <encrypted|string|object> } }
    // from proxy/apiResponse helpers without assuming a single payload shape.
    let cursor: unknown = input;
    for (let i = 0; i < 4; i += 1) {
        if (!cursor || typeof cursor !== "object") return cursor;
        const record = cursor as Record<string, unknown>;
        if (!("data" in record)) return cursor;
        cursor = record.data;
    }
    return cursor;
};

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
            const rawPayload = unwrapDataEnvelope(result);
            const rawData = decryptIfEnabled(rawPayload as unknown);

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
// end employee list and org related hooks


// start employee detail related hooks and utils, with flexible payload parsing and view model mapping for existing UI.
export const mapEmployeeDetailToViewModel = (
    employeeDetail: EmployeeDetailData | undefined,
    employeeName: string,
): EmployeeDetailViewModel => {
    const detailObj = employeeDetail as Record<string, unknown> | undefined;
    const wrapped = detailObj?.employeeDetails;
    const detail: EmployeeDetailData | undefined = Array.isArray(wrapped)
        ? (wrapped[0] as EmployeeDetailData) ?? employeeDetail
        : wrapped && typeof wrapped === "object"
            ? (wrapped as EmployeeDetailData)
            : employeeDetail;

    const firstName = String(detail?.emp_firstname ?? "").trim();
    const lastName = String(detail?.emp_lastname ?? "").trim();
    const displayName = employeeName || [firstName, lastName].filter(Boolean).join(" ") || "N/A";
    const displayId = detail?.employee_id ? String(detail.employee_id) : "N/A";
    const displayDesignation = detail?.job_title ? String(detail.job_title) : "N/A";
    const displayEmail = detail?.emp_work_email ? String(detail.emp_work_email) : "N/A";
    const displayLocation = detail?.emp_city_code ? String(detail.emp_city_code) : "N/A";
    const displayStatus = detail?.punch_status ? String(detail.punch_status) : "N/A";
    const displayDepartment = detail?.work_station ? String(detail.work_station) : "N/A";
    const displayReportingManager = detail?.manager_name ? String(detail.manager_name) : "N/A";

    const rawProfilePhoto = String(detail?.profile_picture ?? "").trim();
    const displayProfilePhoto =
        rawProfilePhoto &&
            (rawProfilePhoto.startsWith("data:image") ||
                rawProfilePhoto.startsWith("http://") ||
                rawProfilePhoto.startsWith("https://"))
            ? rawProfilePhoto
            : "";
    const rawManagerPhoto = String(detail?.manager_profile_picture ?? "").trim();
    const displayManagerPhoto =
        rawManagerPhoto &&
            (rawManagerPhoto.startsWith("data:image") ||
                rawManagerPhoto.startsWith("http://") ||
                rawManagerPhoto.startsWith("https://"))
            ? rawManagerPhoto
            : "";
    const profileInitials = getInitials(displayName) || "U";

    return {
        displayName,
        displayId,
        displayDesignation,
        displayEmail,
        displayLocation,
        displayStatus,
        displayBusinessUnit: "NuWave Communication pvt ltd.",
        displayDepartment,
        displayReportingManager,
        displayProfilePhoto,
        displayManagerPhoto,
        profileInitials,
    };
};

const normalizeMonth = (month?: string | null): string | undefined => {
    if (!month) return undefined;
    const value = String(month).trim();
    if (!value) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.slice(0, 7) : value;
};

export const useEmployeeDetail = (employeeNumber: string | null, month?: string) => {
    const normalizedMonth = normalizeMonth(month);

    return useQuery({
        queryKey: ["attendance-org-employee-detail", employeeNumber, normalizedMonth],
        queryFn: async (): Promise<EmployeeDetailData> => {
            const response = await fetch(FETCH_ORG_EMPLOYEE_DETAIL, {
                method: "POST",
                ...getHeader(),
                body: (() => {
                    const encryptionEnabled = isEncryptionEnabled();
                    const raw = { empId: employeeNumber, month: normalizedMonth };
                    const encrypted = encryptIfEnabled(raw);
                    return JSON.stringify(encryptionEnabled ? { payload: encrypted } : raw);
                })(),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err?.message || "Failed to fetch employee details");
            }

            const result = await response.json();

            const payload = decryptIfEnabled(
                (result?.data?.data ?? result?.data ?? result) as unknown
            ) as Record<string, any>;

            // API returns data.employeeDetails as the employee record (with attendanceSummary inside it)
            const employeeRecord = (payload?.employeeDetails ?? payload?.employee ?? payload) as Record<string, any>;
            return {
                ...employeeRecord,
            } as EmployeeDetailData;
        },
        enabled: !!employeeNumber,
        placeholderData: (previousData) => previousData,
        staleTime: 1000 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
        retry: 1,
    });
};

export const useAttendanceEmployeeContext = (selectedMonth?: string) => {
    const selectedEmployee = useAttendanceEmployeeStore((state) => state.selectedEmployee);
    const { data: orgData } = useAttendanceOrg();
    const canViewEmployeeDropdown = orgData?.canViewDropdown ?? false;
    const isEmployeeView = canViewEmployeeDropdown && !!selectedEmployee;

    const {
        data: employeeDetail,
        isLoading: isDetailLoading,
        error: detailError,
    } = useEmployeeDetail(selectedEmployee?.id ?? null, selectedMonth);

    const employeeAttendanceSummary =
        (employeeDetail?.attendanceSummary as Record<string, unknown> | undefined) ?? undefined;

    return {
        selectedEmployee,
        canViewEmployeeDropdown,
        isEmployeeView,
        employeeDetail,
        isDetailLoading,
        detailError,
        employeeAttendanceSummary,
    };
};
// end employee detail related hooks and utils, with flexible payload parsing and view model mapping for existing UI.


// It's employee search and selection related hook that uses the above org employee list and detail hooks, with additional state management.
export const useAttendanceEmployeeSearch = () => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const { data, isLoading, isError, isFetched } = useAttendanceOrg();
    const employees = data?.employees ?? [];
    const canViewDropdown = data?.canViewDropdown ?? false;

    const { selectedEmployee, setSelectedEmployee, clearSelectedEmployee } = useAttendanceEmployeeStore();
    const router = useRouter();
    const pathname = usePathname();
    const isAttendancePage = pathname.endsWith("/attendance");

    useEffect(() => {
        if (!isAttendancePage) {
            clearSelectedEmployee();
            setQuery("");
            setIsOpen(false);
        }
    }, [isAttendancePage, clearSelectedEmployee]);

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
        if (!isAttendancePage) {
            router.push("/attendance");
        }
    };

    const buttonLabel = selectedEmployee?.name ?? "Search Employee";
    const shouldHideDropdown = isFetched && !isLoading && !isError && !canViewDropdown;

    return {
        query,
        setQuery,
        isOpen,
        setIsOpen,
        isLoading,
        isError,
        filteredEmployees,
        selectedEmployee,
        handleEmployeeSelect,
        buttonLabel,
        shouldHideDropdown,
    };
};