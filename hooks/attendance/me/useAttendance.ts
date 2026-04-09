import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { getAccessToken } from "@/utils/auth";

const ATTENDANCE_API_PATH = API_ENDPOINTS.ATTENDANCE.INDEX;
export const ATTENDANCE_SUMMARY_QUERY_ROOT = ["attendance-summary"] as const;

const normalizeMonth = (month?: string) => {
    if (!month) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month;
};

export const getAttendanceSummaryQueryKey = (month?: string) => {
    const normalizedMonth = normalizeMonth(month);
    return [...ATTENDANCE_SUMMARY_QUERY_ROOT, normalizedMonth] as const;
};

const getHeaders = () => {
    const token = getAccessToken() || "";
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

export const useAttendanceTab = () => {
    // const [activeTab, setActiveTab] = useState("attendance");
    const [activeUserTab, setActiveUserTab] = useState("attendance");

    return {
        // activeTab,
        // setActiveTab,
        activeUserTab,
        setActiveUserTab,
    };
};

// Hook for managing month selection and attendance data display.
export const useAttendanceMonthSelection = () => {
    const [selectedMonth, setSelectedMonth] = useState<string | undefined>(() => {
        // Initialize to current month (YYYY-MM format).
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    });
    return {
        selectedMonth,
        setSelectedMonth,
    };
};

// Hook to fetch attendance summary data for the selected month, with support for encryption and optimized refetching.
export const useAttendance = (month?: string, enabled: boolean = true) => {
    const normalizedMonth = normalizeMonth(month);

    return useQuery<any>({
        queryKey: getAttendanceSummaryQueryKey(month),
        enabled,
        queryFn: async () => {
            const encryptionEnabled = isEncryptionEnabled();
            const raw = month ? { month: normalizedMonth } : {};
            const encryptedPayload = encryptIfEnabled(raw);
            const requestBody = encryptionEnabled ? { payload: encryptedPayload } : raw;
            const response = await fetch(`${ATTENDANCE_API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(requestBody),
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch attendance summary: ${response.statusText}`);
            }
            const json = await response.json();
            return decryptIfEnabled(json.data) ?? json;
        },
        placeholderData: (previousData: any) => previousData,
        staleTime: 1000 * 30,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    });
};

// Hook to manage attendance data state, ensuring that employee-specific summary remains visible while loading new data.
export const useResolvedAttendanceData = (params: {
    selectedMonth?: string;
    isEmployeeView: boolean;
    employeeAttendanceSummary?: Record<string, unknown>;
}) => {
    const { selectedMonth, isEmployeeView, employeeAttendanceSummary } = params;

    const { data } = useAttendance(selectedMonth, !isEmployeeView);

    const attendanceData = useMemo(() => {
        if (isEmployeeView) {
            return employeeAttendanceSummary;
        }
        return data;
    }, [data, employeeAttendanceSummary, isEmployeeView]);

    return { attendanceData };
};
