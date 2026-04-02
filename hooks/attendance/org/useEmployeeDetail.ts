import { useQuery } from "@tanstack/react-query";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";
import { useCanViewEmployeeAttendance } from "./attendancePermission";
import { getInitials } from "./useEmployeeList";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
const FETCH_ORG_EMPLOYEE_DETAIL = API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEE_DETAIL;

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

const getHeader = () => {
    const token = getAccessToken() || "";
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

// start employee detail related hooks and utils, with flexible payload parsing and view model mapping for existing UI.
export const mapEmployeeDetailToViewModel = (
    employeeDetail: EmployeeDetailData | undefined,
    employeeName: string,
): EmployeeDetailViewModel => {
    const detail = employeeDetail as Record<string, unknown> | undefined;
    const firstName = String(detail?.emp_firstname ?? "").trim();
    const lastName = String(detail?.emp_lastname ?? "").trim();
    const displayName = employeeName || [firstName, lastName].filter(Boolean).join(" ") || "N/A";
    const displayId = detail?.employee_id ? String(detail.employee_id) : "N/A";
    const displayDesignation = detail?.job_title ? String(detail.job_title) : "N/A";
    const displayEmail = detail?.emp_work_email ? String(detail.emp_work_email) : "N/A";
    const displayLocation = detail?.emp_city_code ? String(detail.emp_city_code) : "N/A";
    const rawPunch = String(detail?.punch_status ?? "").trim();
    let displayStatus = "N/A";
    if (rawPunch) {
        const s = rawPunch.toLowerCase();
        if (s.includes("not in") || /not\s*in/.test(s)) {
            displayStatus = "Not In Yet";
        } else if (/\b(in)\b|checked in|clocked in|present/.test(s)) {
            displayStatus = "In";
        } else if (/\b(out)\b|checked out|clocked out|absent/.test(s)) {
            displayStatus = "Out";
        } else {
            // Preserve original when it doesn't match known patterns
            displayStatus = rawPunch;
        }
    }
    const displayDepartment = detail?.work_station ? String(detail.work_station) : "N/A";
    const displayReportingManager = detail?.manager_name ? String(detail.manager_name) : "N/A";
    const displayProfilePhoto = String(detail?.profile_picture ?? "").trim();
    const displayManagerPhoto = String(detail?.manager_profile_picture ?? "").trim();
    const profileInitials = getInitials(displayName) || "U";

    const statusLower = displayStatus.toLowerCase();
    const displayStatusClass =
        statusLower === "in" ? "bg-success text-white" :
        statusLower === "out" ? "bg-danger text-white" :
        "bg-warning text-dark";

    return {
        displayName, displayId, displayDesignation, displayEmail, displayLocation, displayStatus, displayStatusClass, displayBusinessUnit: "NuWave Communication pvt ltd.", displayDepartment, displayReportingManager, displayProfilePhoto, displayManagerPhoto, profileInitials,
    };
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
            ) as Record<string, unknown>;

            // API returns employee details as a flat object in employeeDetails.
            const employeeRecord = payload?.employeeDetails ?? payload?.employee ?? payload;
            if (!employeeRecord || typeof employeeRecord !== "object") {
                return {} as EmployeeDetailData;
            }
            return employeeRecord as EmployeeDetailData;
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
    const { canViewDropdown } = useCanViewEmployeeAttendance();
    const isEmployeeView = canViewDropdown && !!selectedEmployee;

    const {
        data: employeeDetail,
        isLoading: isDetailLoading,
        error: detailError,
    } = useEmployeeDetail(selectedEmployee?.id ?? null, selectedMonth);

    const employeeAttendanceSummary =
        (employeeDetail?.attendanceSummary as Record<string, unknown> | undefined) ?? undefined;

    return {
        selectedEmployee, canViewEmployeeDropdown: canViewDropdown, isEmployeeView, employeeDetail, isDetailLoading, detailError, employeeAttendanceSummary,
    };
};

const normalizeMonth = (month?: string | null): string | undefined => {
    if (!month) return undefined;
    const value = String(month).trim();
    if (!value) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.slice(0, 7) : value;
};
// end employee detail related hooks and utils, with flexible payload parsing and view model mapping for existing UI.
