import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";

const CUSTOM_PUNCH_FORM_STORAGE_KEY = "attendance_custom_punch_form";
const ATTENDANCE_API_PATH = API_ENDPOINTS.ATTENDANCE.INDEX;
const CUSTOM_PUNCH_API_PATH = API_ENDPOINTS.ATTENDANCE.CUSTOM_PUNCH_IN_OUT;
const LOG_DETAILS_API_PATH = API_ENDPOINTS.ATTENDANCE.LOG_DETAILS;

export type Status =
    | "PRESENT"
    | "ABSENT"
    | "WEEK_OFF"
    | "PAID_LEAVE"
    | "UNPAID_LEAVE"
    | "HOLIDAY"
    | "LEAVE";

export type PunchEntry = {
    inTime: string;
    outTime?: string;
};

export type Row = {
    id: string;
    date: string;
    dateLabel: string;
    status: Status;
    effective?: string;
    gross?: string;
    break?: string;
    hint?: string;
    punches?: PunchEntry[];
};

export type MonthItem = {
    startDate: string;
    endDate: string;
    monthYear: string;
    month: string;
    year: string;
    monthName: string;
};

export type MonthTab = {
    value: string;
    label: string;
    title: string;
};

type AttendanceTone = "info" | "success" | "danger" | "primary" | "warning" | "secondary";
type UnknownRecord = Record<string, unknown>;

interface SummaryMetricConfig {
    key: keyof AttendanceSummaryMetrics;
    label: string;
    icon: string;
    tone: AttendanceTone;
}

interface TimeMetricConfig {
    key: keyof AttendanceTimeSummary;
    label: string;
    icon: string;
    tone: AttendanceTone;
}
export interface CustomPunchFormState {
    punchType: "in" | "out";
    date: string;
    time: string;
    message: string;
    isPending: boolean;
}
export interface AttendanceSummaryMetrics {
    workingDays: number;
    presentDays: number;
    absentDays: number;
    paidLeaves: number;
    unpaidLeaves: number;
    payableDays: number;
}

export interface AttendanceTimeSummary {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
}

export interface AttendanceSummaryCardViewModel {
    key: keyof AttendanceSummaryMetrics;
    title: string;
    value: number;
    iconClass: string;
    iconWrapClass: string;
    borderClass: string;
    colClass: string;
}

export interface AttendanceTimeCardViewModel {
    key: keyof AttendanceTimeSummary;
    title: string;
    value: string;
    iconClass: string;
    iconWrapClass: string;
    colClass: string;
    tone: AttendanceTone;
}

export interface AttendanceHeaderTab {
    key: "summary" | "logs" | "attendance";
    label: "Summary" | "Logs" | "Attendance";
}

const SUMMARY_FIELD_KEYS: ReadonlyArray<SummaryMetricConfig> = [
    { key: "workingDays", label: "Working Days", icon: "pli-time-clock", tone: "info" },
    { key: "presentDays", label: "Present Days", icon: "pli-calendar-4", tone: "success" },
    { key: "absentDays", label: "Absent Days", icon: "pli-calendar", tone: "danger" },
    { key: "paidLeaves", label: "Paid Leaves", icon: "pli-money", tone: "primary" },
    { key: "unpaidLeaves", label: "Unpaid Leaves", icon: "pli-money-bag", tone: "warning" },
    { key: "payableDays", label: "Payable Days", icon: "pli-wallet", tone: "secondary" },
];

const TIMELOG_FIELD_KEYS: ReadonlyArray<TimeMetricConfig> = [
    { key: "grossHours", label: "Gross Hours", icon: "pli-timer", tone: "success" },
    { key: "effectiveHours", label: "Effective Hours", icon: "pli-clock", tone: "info" },
    { key: "breakHours", label: "Break Hours", icon: "pli-pause", tone: "warning" },
    { key: "remainingHours", label: "Remaining Hours", icon: "pli-receipt-4", tone: "secondary" },
];

const getNumber = (value: unknown): number => {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
};

export const getAttendanceHeaderTabs = (canViewEmployeeDropdown: boolean): AttendanceHeaderTab[] => {
    return [
        { key: "summary", label: "Summary" },
        {
            key: canViewEmployeeDropdown ? "logs" : "attendance",
            label: canViewEmployeeDropdown ? "Logs" : "Attendance",
        },
    ];
};

export const getDefaultAttendanceHeaderTab = (
    tabs: AttendanceHeaderTab[],
    canViewEmployeeDropdown: boolean,
    hasSelectedEmployee: boolean
): AttendanceHeaderTab["key"] => {
    if (canViewEmployeeDropdown && hasSelectedEmployee) {
        return tabs.find((tab) => tab.key === "logs")?.key ?? tabs[0]?.key ?? "summary";
    }

    if (canViewEmployeeDropdown) {
        return tabs.find((tab) => tab.key === "summary")?.key ?? tabs[0]?.key ?? "summary";
    }

    return tabs.find((tab) => tab.key === "attendance")?.key ?? tabs[0]?.key ?? "summary";
};

export const useAttendanceHeaderSummaryTabs = (
    canViewEmployeeDropdown: boolean,
    hasSelectedEmployee: boolean,
    onTabChange?: (tab: string) => void
) => {
    const tabs = useMemo(
        () => getAttendanceHeaderTabs(canViewEmployeeDropdown),
        [canViewEmployeeDropdown]
    );
    const defaultTab = useMemo(
        () => getDefaultAttendanceHeaderTab(tabs, canViewEmployeeDropdown, hasSelectedEmployee),
        [tabs, canViewEmployeeDropdown, hasSelectedEmployee]
    );
    const [activeTab, setActiveTab] = useState<AttendanceHeaderTab["key"]>(defaultTab);

    useEffect(() => {
        setActiveTab(defaultTab);
        onTabChange?.(defaultTab);
    }, [defaultTab, onTabChange]);

    const handleTabClick = (tabKey: AttendanceHeaderTab["key"]) => {
        setActiveTab(tabKey);
        onTabChange?.(tabKey);
    };

    return {
        tabs,
        activeTab,
        handleTabClick,
    };
};

export const mapAttendanceSummaryMetrics = (data: unknown): AttendanceSummaryMetrics => {
    const source = (data ?? {}) as UnknownRecord;

    return {
        workingDays: getNumber(source.workingDays ?? source.working_days),
        presentDays: getNumber(source.presentDays ?? source.present_days),
        absentDays: getNumber(source.absentDays ?? source.absent_days),
        paidLeaves: getNumber(source.paidLeaves ?? source.paid_leave),
        unpaidLeaves: getNumber(source.unpaidLeaves ?? source.unpaid_leave),
        payableDays: getNumber(source.payableDays ?? source.payable_days),
    };
};

export const mapAttendanceSummaryCards = (data: unknown): AttendanceSummaryCardViewModel[] => {
    const summary = mapAttendanceSummaryMetrics(data);

    return SUMMARY_FIELD_KEYS.map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: summary[key],
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        borderClass: `border-${tone}`,
        colClass: "col-lg-2 col-md-4 col-sm-6",
    }));
};

export const mapAttendanceTimeCards = (summary: AttendanceTimeSummary): AttendanceTimeCardViewModel[] => {
    return TIMELOG_FIELD_KEYS.map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: summary[key],
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        colClass: "col-lg-3 col-md-6",
        tone,
    }));
};

// Get current local date and time in standardized formats.
export const getCurrentLocalDateTime = () => {
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const localTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return { localDate, localTime };
};

// Convert datetime string to HH:MM format for input fields.
export const toInputTime = (dateTime?: string): string | null => {
    if (!dateTime) return null;
    const d = new Date(dateTime.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return null;
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const getMeridiemFromTime = (time24: string): "" | "AM" | "PM" => {
    const match = time24.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return "";

    const hours = Number(match[1]);
    if (!Number.isFinite(hours) || hours < 0 || hours > 23) return "";
    return hours >= 12 ? "PM" : "AM";
};

// Restore form state from localStorage or return defaults.
const getInitialFormState = (todayDate: string): { date: string; time: string } => {
    const fallback = getCurrentLocalDateTime();

    if (typeof window === "undefined") {
        return { date: todayDate, time: fallback.localTime };
    }

    try {
        const savedRaw = localStorage.getItem(CUSTOM_PUNCH_FORM_STORAGE_KEY);
        if (!savedRaw) {
            return { date: todayDate, time: fallback.localTime };
        }

        const saved = JSON.parse(savedRaw) as { date?: string; time?: string };
        const isDateValid = !!saved?.date && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) && saved.date <= todayDate;
        const isTimeValid = !!saved?.time && /^\d{2}:\d{2}$/.test(saved.time);

        return {
            date: isDateValid && saved.date ? saved.date : todayDate,
            time: isTimeValid && saved.time ? saved.time : fallback.localTime,
        };
    } catch {
        return { date: todayDate, time: fallback.localTime };
    }
};

// Determine next allowed punch type based on day logs.
const getNextPunchType = (dayLogsData: any): "in" | "out" => {
    const logs = Array.isArray(dayLogsData?.logs) ? dayLogsData.logs : [];
    if (logs.length === 0) {
        return "in";
    }

    const hasOpenSession = logs.some((entry: { outTime?: string | null }) => !entry?.outTime);
    return hasOpenSession ? "out" : "in";
};

// Build month-tab metadata once from server month payload.
export const buildMonthTabs = (months?: MonthItem[]): MonthTab[] => {
    if (!months || months.length === 0) return [];

    return months.map((monthItem) => ({
        value: monthItem.monthYear,
        label: monthItem.monthName.slice(0, 3).toUpperCase(),
        title: `${monthItem.monthName} ${monthItem.year}`,
    }));
};

const normalizeHourDisplay = (value: unknown): string | undefined => {
    const normalized = String(value ?? "").trim();
    if (!normalized || normalized === "-" || normalized === "--" || normalized.toLowerCase() === "null") {
        return undefined;
    }
    return normalized;
};

const parseDurationToMinutes = (value: unknown): number | null => {
    const text = String(value ?? "").trim().toLowerCase();
    if (!text || text === "-" || text === "--" || text === "null") {
        return null;
    }

    const hhmmss = text.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (hhmmss) {
        const hours = Number(hhmmss[1] ?? 0);
        const minutes = Number(hhmmss[2] ?? 0);
        const seconds = Number(hhmmss[3] ?? 0);
        return hours * 60 + minutes + Math.floor(seconds / 60);
    }

    const hMatch = text.match(/(\d+)\s*h/);
    const mMatch = text.match(/(\d+)\s*m/);
    if (hMatch || mMatch) {
        const hours = Number(hMatch?.[1] ?? 0);
        const minutes = Number(mMatch?.[1] ?? 0);
        return hours * 60 + minutes;
    }

    return null;
};

const formatMinutesAsHm = (totalMinutes: number): string => {
    const safeMinutes = Math.max(0, totalMinutes);
    const hours = Math.floor(safeMinutes / 60);
    const minutes = safeMinutes % 60;
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h`;
    return `${minutes}m`;
};

// Convert raw API log into a UI-safe row object used by attendance timeline.
export const mapLogToRow = (log: any, index: number): Row => {
    let status: Status = "PRESENT";
    const label = String(log.label || "").toUpperCase();
    const leaveTypeStr = String(log.leaveType || "");
    const normalizedLeaveType = leaveTypeStr.toUpperCase();

    if (label === "PRESENT") status = "PRESENT";
    else if (label === "ABSENT") status = "ABSENT";
    else if (label.includes("WEEK OFF")) status = "WEEK_OFF";
    else if (label === "HOLIDAY") status = "HOLIDAY";
    else if (label === "LEAVE") {
        if (normalizedLeaveType.includes("UNPAID")) status = "UNPAID_LEAVE";
        else if (normalizedLeaveType.includes("PAID")) status = "PAID_LEAVE";
        else status = "LEAVE";
    }

    const leaveTail = leaveTypeStr.includes(":") ? leaveTypeStr.split(":").pop() : "";
    const isHalfDay = leaveTypeStr.toUpperCase().includes("HALF DAY") || leaveTail === "3" || leaveTail === "4";
    const halfLabel = leaveTail === "3" ? "FIRST HALF" : leaveTail === "4" ? "SECOND HALF" : isHalfDay ? "HALF DAY" : "";

    const isUnpaid = normalizedLeaveType.includes("UNPAID");
    const isPaid = normalizedLeaveType.includes("PAID");

    const isFullDayLeave = (status === "PAID_LEAVE" || status === "UNPAID_LEAVE" || status === "LEAVE") && !isHalfDay;
    const hasPunches = Array.isArray(log.punches) && log.punches.length > 0;
    const isSilentAbsent = status === "ABSENT" && !hasPunches;
    const shouldHideHours = isFullDayLeave || status === "HOLIDAY" || status === "WEEK_OFF" || isSilentAbsent;

    let displayHint: string | undefined;
    if (leaveTypeStr && leaveTypeStr.includes(":")) {
        displayHint = leaveTypeStr.split(":")[1] || undefined;
    } else if (leaveTypeStr) {
        displayHint = leaveTypeStr || undefined;
    }

    if (isHalfDay) {
        const paidText = isUnpaid ? "UNPAID" : isPaid ? "PAID" : "LEAVE";
        displayHint = halfLabel ? `${halfLabel} - ${paidText}` : paidText;
    }

    if (!displayHint && status === "ABSENT" && hasPunches) {
        displayHint = "Attendance missing";
    }

    const safeDate = log.date ? new Date(`${log.date}T00:00:00`) : null;
    const rawBreak = log.break_hours

    const resolvedBreak = (() => {
        const explicitBreak = normalizeHourDisplay(rawBreak);
        if (explicitBreak) return explicitBreak;

        const grossMinutes = parseDurationToMinutes(log.gross_hours);
        const effectiveMinutes = parseDurationToMinutes(log.effective_hours);

        if (grossMinutes === null || effectiveMinutes === null) return undefined;
        if (grossMinutes < effectiveMinutes) return undefined;

        return formatMinutesAsHm(grossMinutes - effectiveMinutes);
    })();

    return {
        id: log.date || String(index),
        date: log.date,
        dateLabel: safeDate
            ? safeDate.toLocaleDateString("en-GB", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
            })
            : "-",
        status,
        effective: !shouldHideHours ? normalizeHourDisplay(log.effective_hours) : undefined,
        gross: !shouldHideHours ? normalizeHourDisplay(log.gross_hours) : undefined,
        break: !shouldHideHours ? resolvedBreak : undefined,
        hint: displayHint,
        punches: log.punches || [],
    };
};

export const computeStats = (summary: any, rows: Row[]) => {
    if (summary) {
        const present = Number(summary.presentDays ?? summary.present_days ?? rows.filter((row) => row.status === "PRESENT").length);
        const absent = Number(summary.absentDays ?? summary.absent_days ?? rows.filter((row) => row.status === "ABSENT").length);
        const paid = Number(summary.paidLeaves ?? summary.paid_leave ?? 0);
        const unpaid = Number(summary.unpaidLeaves ?? summary.unpaid_leave ?? 0);
        const leave = paid + unpaid + Number(summary.leaveDays ?? summary.leave ?? 0);
        const holiday = Number(summary.holiday ?? summary.holidays ?? rows.filter((row) => row.status === "HOLIDAY").length);
        return { present, absent, paid, unpaid, leave, holiday };
    }

    if (rows.length > 0) {
        const present = rows.filter((row) => row.status === "PRESENT").length;
        const absent = rows.filter((row) => row.status === "ABSENT").length;
        const paid = rows.filter((row) => row.status === "PAID_LEAVE").length;
        const unpaid = rows.filter((row) => row.status === "UNPAID_LEAVE").length;
        const leaveOnly = rows.filter((row) => row.status === "LEAVE").length;
        const leave = paid + unpaid + leaveOnly;
        const holiday = rows.filter((row) => row.status === "HOLIDAY").length;
        return { present, absent, paid, unpaid, leave, holiday };
    }

    return { present: 0, absent: 0, paid: 0, unpaid: 0, leave: 0, holiday: 0 };
};

export const hasLogsForRow = (row: Row) => row.status === "PRESENT" || (!!row.punches && row.punches.length > 0);

// Visual metadata used by badge/dot styling in UI components.
export const getHintClassName = (row: Row): string => {
    const hintValue = row.hint ? String(row.hint).toUpperCase() : "";
    const isFullDayOrHalfPaid =
        !!row.hint &&
        (hintValue === "FULL DAY" || (hintValue.includes("HALF") && hintValue.includes("PAID")));

    if (isFullDayOrHalfPaid) return "attn-hintFullDay";
    if (row.status === "ABSENT") return "attn-hintAbsent";
    if (row.status === "HOLIDAY") return "attn-hintHoliday";
    if (row.status === "PAID_LEAVE") return "attn-hintPaidLeave";
    return "attn-hintDefault";
};

export const statusMeta = (status: Status) => {
    switch (status) {
        case "PRESENT":
            return { label: "PRESENT", badge: "bg-success text-white", dot: "bg-success" };
        case "ABSENT":
            return { label: "ABSENT", badge: "bg-danger text-white", dot: "bg-danger" };
        case "WEEK_OFF":
            return { label: "WEEK OFF", badge: "bg-warning text-dark", dot: "bg-warning" };
        case "PAID_LEAVE":
            return { label: "PAID LEAVE", badge: "bg-dark text-white", dot: "bg-dark" };
        case "UNPAID_LEAVE":
            return { label: "UNPAID LEAVE", badge: "bg-dark text-white", dot: "bg-dark" };
        case "HOLIDAY":
            return { label: "HOLIDAY", badge: "bg-info text-dark", dot: "bg-info" };
        case "LEAVE":
            return { label: "LEAVE", badge: "bg-dark text-white", dot: "bg-dark" };
        default:
            return { label: status, badge: "bg-secondary text-white", dot: "bg-secondary" };
    }
};

export const rowStyle = (status: Status): CSSProperties => {
    const common: CSSProperties = {
        padding: 10,
        borderRadius: 14,
        border: "1px solid rgba(0,0,0,0.06)",
        background: "rgba(0,0,0,0.02)",
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
        transition: "transform .12s ease, box-shadow .12s ease",
    };

    if (status === "PRESENT") return { ...common, borderLeft: "4px solid rgba(25,135,84,0.85)" };
    if (status === "ABSENT") return { ...common, borderLeft: "4px solid rgba(220,53,69,0.9)" };
    if (status === "WEEK_OFF") return { ...common, borderLeft: "4px solid rgba(255,193,7,0.9)" };
    if (status === "HOLIDAY") return { ...common, borderLeft: "4px solid rgba(13,202,240,0.9)" };
    return { ...common, borderLeft: "4px solid rgba(108,117,125,0.9)" };
};

type PopoverPos = {
    top: number;
    left: number;
};

// Keep popover inside viewport while preferring right-side placement.
const calculatePopoverPos = (rect: DOMRect, entriesCount: number): PopoverPos => {
    const gap = 12;
    const width = 360;

    const viewportHeight = window.innerHeight;
    const maxAllowedHeight = Math.max(200, viewportHeight - 24);
    const estimatedHeight = Math.min(Math.max(220, 150 + entriesCount * 62), maxAllowedHeight);

    let left = rect.right + gap;
    if (left + width > window.innerWidth - 8) {
        left = rect.left - gap - width;
    }
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));

    const maxTop = viewportHeight - estimatedHeight - 8;
    const spaceBelow = viewportHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;

    let top: number;
    if (spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove) {
        top = rect.top + rect.height / 2 - estimatedHeight / 2;
    } else {
        top = rect.top - gap - estimatedHeight;
    }
    top = Math.max(8, Math.min(top, maxTop));

    return { top, left };
};



const normalizeMonth = (month?: string) => {
    if (!month) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month;
};

const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : "";
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

export const useAttendance = (month?: string, enabled: boolean = true) => {
    const normalizedMonth = normalizeMonth(month);

    return useQuery<any>({
        queryKey: ["attendance-summary", normalizedMonth],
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
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
};

export const useResolvedAttendanceData = (params: {
    selectedMonth?: string;
    isEmployeeView: boolean;
    employeeAttendanceSummary?: Record<string, unknown>;
    isEmployeeDetailLoading: boolean;
}) => {
    const {
        selectedMonth,
        isEmployeeView,
        employeeAttendanceSummary,
        isEmployeeDetailLoading,
    } = params;

    const { data } = useAttendance(selectedMonth, !isEmployeeView);

    const attendanceData = useMemo(() => {
        if (isEmployeeView) {
            // Keep previous/available summary visible while loading next month.
            return employeeAttendanceSummary;
        }

        return data;
    }, [data, employeeAttendanceSummary, isEmployeeView]);

    return {
        attendanceData,
    };
};

export const useAttendanceLogDetails = (date?: string | null) => {
    return useQuery<any>({
        queryKey: ["attendance-log-details", date],
        queryFn: async () => {
            if (!date) return null;
            const encryptionEnabled = isEncryptionEnabled();
            const raw = { date };
            const encryptedPayload = encryptIfEnabled(raw);
            const requestBody = encryptionEnabled ? { payload: encryptedPayload } : raw;
            const response = await fetch(`${LOG_DETAILS_API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(requestBody),
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch log details: ${response.statusText}`);
            }
            const json = await response.json();
            return decryptIfEnabled(json.data) ?? json;
        },
        enabled: !!date,
        staleTime: 1000 * 60 * 5,
    });
};

export type CustomPunchPayload = {
    punchType: "in" | "out";
    date: string;
    time: string;
};

export const useAttendanceCustomPunch = () => {
    return useMutation<any, Error, CustomPunchPayload>({
        mutationFn: async (payload) => {
            const encryptionEnabled = isEncryptionEnabled();
            const encryptedPayload = encryptIfEnabled(payload);
            const requestBody = encryptionEnabled ? { payload: encryptedPayload } : payload;
            const response = await fetch(`${CUSTOM_PUNCH_API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(requestBody),
            });

            const json = await response.json().catch(() => ({}));
            if (!response.ok || json?.success === false) {
                throw new Error(json?.message || "Failed to process custom punch in/out");
            }

            return decryptIfEnabled(json?.data) ?? json;
        },
    });
};

// Manage custom punch form state, validation, storage, and submission.
export const useAttendanceCustomPunchForm = () => {
    const { localDate: todayDate } = getCurrentLocalDateTime();
    const initialFormState = useMemo(() => getInitialFormState(todayDate), [todayDate]);

    const [punchType, setPunchType] = useState<"in" | "out">("in");
    const [date, setDate] = useState(() => initialFormState.date);
    const [time, setTime] = useState(() => initialFormState.time);
    const [message, setMessage] = useState("");

    const customPunchMutation = useAttendanceCustomPunch();
    const { data: dayLogsData } = useAttendanceLogDetails(date);

    // Update punch type based on logs from the selected date.
    const nextAllowedPunchType = useMemo(() => getNextPunchType(dayLogsData), [dayLogsData]);

    useEffect(() => {
        setPunchType(nextAllowedPunchType);
    }, [nextAllowedPunchType]);

    // Persist form state to localStorage whenever date or time changes.
    useEffect(() => {
        if (typeof window === "undefined") return;
        localStorage.setItem(CUSTOM_PUNCH_FORM_STORAGE_KEY, JSON.stringify({ date, time }));
    }, [date, time]);

    const meridiem = useMemo(() => getMeridiemFromTime(time), [time]);

    const isPunchInNext = punchType === "in";
    const nextActionTitle = isPunchInNext ? "Next Action: Punch In" : "Next Action: Punch Out";
    const nextActionHint = isPunchInNext
        ? "Note: You are currently punched out. Click Punch In to start a new session."
        : "Note: You are currently punched in. Click Punch Out to close the active session.";

    // Submit punch request and update local state/message on response.
    const handleSubmit = async () => {
        try {
            setMessage("");
            const response = await customPunchMutation.mutateAsync({
                punchType,
                date,
                time,
            });

            const persistedTime =
                toInputTime(response?.currentPunchTime) ||
                (punchType === "in" ? toInputTime(response?.firstPunchIn) : toInputTime(response?.lastPunchOut));

            if (persistedTime) {
                setTime(persistedTime);
            }

            const workingSessionTime = response?.workingSessionTime ? ` | Session: ${response.workingSessionTime}` : "";
            setMessage(`${punchType === "in" ? "Punch in" : "Punch out"} saved successfully${workingSessionTime}`);
            setPunchType((current) => (current === "in" ? "out" : "in"));
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Failed to process punch");
        }
    };

    return {
        punchType,
        date,
        time,
        meridiem,
        message,
        isPending: customPunchMutation.isPending,
        todayDate,
        isPunchInNext,
        nextActionTitle,
        nextActionHint,
        setDate,
        setTime,
        handleSubmit,
    };
};

export const useAttendanceTab = () => {
    const [activeTab, setActiveTab] = useState('attendance');
    const [activeUserTab, setActiveUserTab] = useState('attendance');

    return {
        activeTab,
        setActiveTab,
        activeUserTab,
        setActiveUserTab,
    };
};

// Hook for managing month selection and attendance data display
export const useAttendanceMonthSelection = () => {
    const [selectedMonth, setSelectedMonth] = useState<string | undefined>(() => {
        // Initialize to current month (YYYY-MM format)
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    });

    return {
        selectedMonth,
        setSelectedMonth,
    };
};

export const useAttendanceLogTable = (params: {
    months?: MonthItem[];
    selectedMonth?: string | null;
    onMonthChange?: (monthYear: string) => void;
    summary?: any;
}) => {
    const { months, selectedMonth, onMonthChange, summary } = params;

    const computedTabs = useMemo(() => buildMonthTabs(months), [months]);
    const [activeMonth, setActiveMonth] = useState<string>(() => selectedMonth ?? computedTabs[0]?.value ?? "");

    // Sync activeMonth when selectedMonth prop changes or when tabs load for first time
    useEffect(() => {
        const hasSelectedMonth = !!selectedMonth && computedTabs.some((tab) => tab.value === selectedMonth);

        if (hasSelectedMonth && selectedMonth !== activeMonth) {
            setActiveMonth(selectedMonth as string);
            return;
        }

        const hasActiveInTabs = !!activeMonth && computedTabs.some((tab) => tab.value === activeMonth);
        if (!hasActiveInTabs && computedTabs.length > 0) {
            setActiveMonth(computedTabs[0].value);
        }
    }, [selectedMonth, computedTabs, activeMonth]);

    const monthTitle = useMemo(() => {
        const found = computedTabs.find((tab) => tab.value === activeMonth);
        if (found) return found.title;
        return computedTabs[0]?.title ?? "";
    }, [computedTabs, activeMonth]);

    const activeMonthSummary = useMemo(() => {
        if (!summary) return undefined;

        const rawSummaryMonth = String(
            summary?.selectedMonth ??
            summary?.selected_month ??
            summary?.month ??
            ""
        ).trim();
        const normalizedSummaryMonth = /^\d{4}-\d{2}-\d{2}$/.test(rawSummaryMonth)
            ? rawSummaryMonth.slice(0, 7)
            : rawSummaryMonth;

        if (!activeMonth || !normalizedSummaryMonth || normalizedSummaryMonth === activeMonth) {
            return summary;
        }

        return undefined;
    }, [summary, activeMonth]);

    const rows: Row[] = useMemo(() => {
        if (!summary?.logs || summary.logs.length === 0) return [];

        const scopedLogs = activeMonth
            ? summary.logs.filter((log: any) => String(log?.date ?? "").startsWith(activeMonth))
            : summary.logs;

        return scopedLogs.map((log: any, index: number) => mapLogToRow(log, index));
    }, [summary, activeMonth]);

    const stats = useMemo(() => computeStats(activeMonthSummary, rows), [activeMonthSummary, rows]);

    const [popoverRowId, setPopoverRowId] = useState<string | null>(null);
    const [popoverDate, setPopoverDate] = useState<string | null>(null);
    const [popoverPos, setPopoverPos] = useState<PopoverPos | null>(null);
    const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
    const [showHolidayList, setShowHolidayList] = useState(false);

    const needsFetch = useMemo(() => {
        if (!popoverDate || !popoverRowId) return false;
        const row = rows.find((item) => item.id === popoverRowId);
        return !row?.punches || row.punches.length === 0;
    }, [popoverRowId, popoverDate, rows]);

    // Fetch details only when selected row has no punch data preloaded.
    const { data: fetchedDetails, isLoading: isLoadingDetails } = useAttendanceLogDetails(needsFetch ? popoverDate : null);

    const popOpenTimer = useRef<number | null>(null);
    const popCloseTimer = useRef<number | null>(null);

    const clearPopTimers = () => {
        if (popOpenTimer.current) window.clearTimeout(popOpenTimer.current);
        if (popCloseTimer.current) window.clearTimeout(popCloseTimer.current);
        popOpenTimer.current = null;
        popCloseTimer.current = null;
    };

    useEffect(() => {
        return () => {
            clearPopTimers();
        };
    }, []);

    const openPopover = (row: Row, el: HTMLElement) => {
        clearPopTimers();

        popOpenTimer.current = window.setTimeout(() => {
            const rect = el.getBoundingClientRect();
            const entriesCount = Math.max(1, row.punches?.length ?? 0);

            setPopoverRowId(row.id);
            setPopoverDate(row.date);
            setPopoverAnchor(el);
            setPopoverPos(calculatePopoverPos(rect, entriesCount));
        }, 120);
    };

    const closePopover = () => {
        clearPopTimers();

        popCloseTimer.current = window.setTimeout(() => {
            setPopoverRowId(null);
            setPopoverDate(null);
            setPopoverPos(null);
            setPopoverAnchor(null);
        }, 300);
    };

    const keepPopoverOpen = () => {
        if (popCloseTimer.current) window.clearTimeout(popCloseTimer.current);
        popCloseTimer.current = null;
    };

    const activePunchEntries = useMemo(() => {
        if (!popoverRowId) return [];

        const row = rows.find((item) => item.id === popoverRowId);
        if (row?.punches && row.punches.length > 0) return row.punches;

        // Fallback to API details when row punches are not available locally.
        if (fetchedDetails?.logs) return fetchedDetails.logs;

        return [];
    }, [popoverRowId, rows, fetchedDetails]);

    useEffect(() => {
        if (!popoverAnchor) return;

        let raf = 0;
        const handle = () => {
            if (!popoverAnchor) return;
            if (raf) cancelAnimationFrame(raf);

            raf = requestAnimationFrame(() => {
                const rect = popoverAnchor.getBoundingClientRect();
                const entriesCount = Math.max(1, rows.find((item) => item.id === popoverRowId)?.punches?.length ?? 0);
                setPopoverPos(calculatePopoverPos(rect, entriesCount));
            });
        };

        window.addEventListener("scroll", handle, true);
        window.addEventListener("resize", handle);

        return () => {
            window.removeEventListener("scroll", handle, true);
            window.removeEventListener("resize", handle);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [popoverAnchor, popoverRowId, rows]);

    const onSelectMonth = (monthYear: string) => {
        if (!monthYear || monthYear === activeMonth) {
            return;
        }
        setActiveMonth(monthYear);
        onMonthChange?.(monthYear);
    };

    const toggleHolidayList = () => setShowHolidayList((current) => !current);


    return {
        computedTabs,
        activeMonth,
        monthTitle,
        rows,
        stats,
        showHolidayList,
        toggleHolidayList,
        onSelectMonth,
        popoverRowId,
        popoverPos,
        activePunchEntries,
        isLoadingDetails,
        openPopover,
        closePopover,
        keepPopoverOpen,
    };
};
