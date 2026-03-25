import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";
import { ASSET_BASE } from "@/themes/nifty/utils/assets";

const FETCH_ORG_EMPLOYEE_LIST = API_ENDPOINTS.ATTENDANCE_ORG.FETCH_ORG_EMPLOYEE_LIST;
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
// end employee list and org related hooks


// start employee detail related hooks and utils, with flexible payload parsing and view model mapping for existing UI.
export const mapEmployeeDetailToViewModel = (
    employeeDetail: EmployeeDetailData | undefined,
    employeeName: string,
    employeeId: string
): EmployeeDetailViewModel => {
    const displayName = employeeName;
    const displayId = employeeDetail?.employee_id ? String(employeeDetail.employee_id) : employeeId;

    const jobTitleCode = employeeDetail?.jobTitleCode as Record<string, unknown> | undefined;
    const displayDesignation =
        jobTitleCode?.job_title
            ? String(jobTitleCode.job_title)
            : employeeDetail?.emp_title_code
                ? String(employeeDetail.emp_title_code)
                : "N/A";

    const displayEmail = employeeDetail?.emp_work_email ? String(employeeDetail.emp_work_email) : "N/A";
    const displayLocation = employeeDetail?.city_code ? String(employeeDetail.city_code) : "N/A";
    const displayStatus = employeeDetail?.status ? String(employeeDetail.status) : "N/A";

    const workStation = employeeDetail?.workStation as Record<string, unknown> | undefined;
    const displayDepartment =
        workStation?.name
            ? String(workStation.name)
            : employeeDetail?.work_station
                ? String(employeeDetail.work_station)
                : employeeDetail?.emp_department
                    ? String(employeeDetail.emp_department)
                    : employeeDetail?.department
                        ? String(employeeDetail.department)
                        : "N/A";

    const manager = employeeDetail?.manager as Record<string, unknown> | undefined;
    const managerFirstName = manager?.emp_firstname ? String(manager.emp_firstname).trim() : "";
    const managerLastName = manager?.emp_lastname ? String(manager.emp_lastname).trim() : "";
    const displayReportingManager = [managerFirstName, managerLastName].filter(Boolean).join(" ") || "N/A";

    const rawProfilePhoto = String(employeeDetail?.profile_picture ?? "").trim();
console.log('Raw profile photo:', employeeDetail);
    // const displayProfilePhoto =
    //     rawProfilePhoto &&
    //         (rawProfilePhoto.startsWith("data:image") ||
    //             rawProfilePhoto.startsWith("http://") ||
    //             rawProfilePhoto.startsWith("https://"))
    //         ? rawProfilePhoto
    //         : "";
     const displayProfilePhoto =
        rawProfilePhoto ? rawProfilePhoto :`${ASSET_BASE}/img/profile-photos/1.png`
            
 console.log('displayProfilePhoto:', displayProfilePhoto);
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
                status: payload?.status ?? employee?.status,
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