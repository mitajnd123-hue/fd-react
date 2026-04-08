import type { CSSProperties } from "react";
import type { Status, Row, PunchEntry } from "./interface/attendanceLogInterface";

export const toSecondsOfDay = (time: string): number => {
    const match = time.trim().match(/^([0-9]{1,2}):([0-9]{2}):([0-9]{2})\s*(AM|PM)$/i);
    if (!match) return -1;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3]);
    const meridiem = match[4].toUpperCase();

    if (hours === 12) hours = 0;
    if (meridiem === "PM") hours += 12;

    return hours * 3600 + minutes * 60 + seconds;
};

// Cache parsed seconds per PunchEntry object to avoid reparsing time strings
const secondsCache: WeakMap<PunchEntry, number> = new WeakMap();
export const getSecondsForEntry = (entry: PunchEntry): number => {
    const cached = secondsCache.get(entry);
    if (cached !== undefined) return cached;
    const secs = toSecondsOfDay(entry.inTime);
    secondsCache.set(entry, secs);
    return secs;
};

export const normalizeHourDisplay = (value: unknown): string | undefined => {
    const normalized = String(value ?? "").trim();
    if (!normalized || normalized === "-" || normalized === "--" || normalized.toLowerCase() === "null") {
        return undefined;
    }
    return normalized;
};

export const parseDurationToMinutes = (value: unknown): number | null => {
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

export const formatMinutesAsHm = (totalMinutes: number): string => {
    const safeMinutes = Math.max(0, totalMinutes);
    const hours = Math.floor(safeMinutes / 60);
    const minutes = safeMinutes % 60;
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h`;
    return `${minutes}m`;
};

// Convert raw API log into a UI-safe row object used by attendance timeline.
export const mapLogToRow = (
    log: any,
    index: number,
    options?: { summaryBreakHours?: unknown }
): Row => {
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

    const safeDate = log.date ? new Date(`${log.date}T00:00:00`) : null;
    const effectiveDisplay = !shouldHideHours ? normalizeHourDisplay(log.effective_hours) : undefined;
    const grossDisplay = !shouldHideHours ? normalizeHourDisplay(log.gross_hours) : undefined;

    const breakHours = normalizeHourDisplay(log.break_hours);
    const breakMinutes = breakHours ? parseDurationToMinutes(breakHours) : null;
    const fallbackBreakHours = !breakHours && options?.summaryBreakHours
        ? normalizeHourDisplay(options.summaryBreakHours)
        : null;
    const fallbackBreakMinutes = fallbackBreakHours ? parseDurationToMinutes(fallbackBreakHours) : null;
    const resolvedBreak = breakMinutes !== null && breakMinutes > 0
        ? formatMinutesAsHm(breakMinutes)
        : fallbackBreakMinutes !== null && fallbackBreakMinutes > 0
            ? formatMinutesAsHm(fallbackBreakMinutes)
            : undefined;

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
        apiLabel: String(log.label || label).toUpperCase(),
        labelClass: String(log.labelClass || ""),
        effective: effectiveDisplay,
        gross: grossDisplay,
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