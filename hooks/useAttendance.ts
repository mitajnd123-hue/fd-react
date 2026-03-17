import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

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
        break: !shouldHideHours ? normalizeHourDisplay(log.break_hours) : undefined,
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

const API_PATH = API_ENDPOINTS.ATTENDANCE.INDEX;
const CUSTOM_PUNCH_API_PATH = API_ENDPOINTS.ATTENDANCE.CUSTOM_PUNCH_IN_OUT;
const LOG_DETAILS_API_PATH = API_ENDPOINTS.ATTENDANCE.LOG_DETAILS;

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
            const response = await fetch(`${API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify({ month: normalizedMonth }),
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch attendance summary: ${response.statusText}`);
            }
            const json = await response.json();
            return json.data || json;
        },
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: false,
        refetchOnReconnect: "always",
    });
};

export const useAttendanceLogDetails = (date?: string | null) => {
    return useQuery<any>({
        queryKey: ["attendance-log-details", date],
        queryFn: async () => {
            if (!date) return null;
            const response = await fetch(`${LOG_DETAILS_API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify({ date }),
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch log details: ${response.statusText}`);
            }
            const json = await response.json();
            return json.data || json;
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
            const response = await fetch(`${CUSTOM_PUNCH_API_PATH}`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(payload),
            });

            const json = await response.json().catch(() => ({}));
            if (!response.ok || json?.success === false) {
                throw new Error(json?.message || "Failed to process custom punch in/out");
            }

            return json?.data || json;
        },
    });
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

    useEffect(() => {
        if (selectedMonth && selectedMonth !== activeMonth) {
            setActiveMonth(selectedMonth);
        }
    }, [selectedMonth, activeMonth]);

    useEffect(() => {
        if (!selectedMonth && computedTabs.length > 0 && !activeMonth) {
            setActiveMonth(computedTabs[0].value);
        }
    }, [computedTabs, selectedMonth, activeMonth]);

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