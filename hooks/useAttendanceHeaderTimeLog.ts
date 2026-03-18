import { useMemo } from "react";
import { useStopwatch } from "react-timer-hook";

const DEFAULT_GROSS_HOURS = "00:00:00";
const DEFAULT_REMAINING_HOURS = "08:30:00";
const EMPTY_TIME_SUMMARY: TimeSummary = {
    grossHours: "00:00:00",
    breakHours: "00:00:00",
    effectiveHours: "00:00:00",
    remainingHours: "00:00:00",
};

export type TimeSummary = {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
};

const normalizeTime = (t?: string) => {
    if (!t) return undefined;
    const trimmed = String(t).trim();
    if (trimmed === "-" || trimmed === "" || trimmed.toLowerCase() === "null") return undefined;
    if (/^\d{2}:\d{2}$/.test(trimmed)) return `${trimmed}:00`;
    return trimmed;
};

const durationToSeconds = (value?: string): number => {
    const raw = String(value ?? "").trim();
    if (!raw) return 0;

    const normalized = normalizeTime(raw);
    if (normalized && normalized.includes(":")) {
        const [hours = "0", minutes = "0", seconds = "0"] = normalized.split(":");
        const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
        return Number.isFinite(total) ? Math.max(0, total) : 0;
    }

    // Supports values like "1h 23m", "37m", "45s".
    const hoursMatch = raw.match(/(\d+)\s*h/i);
    const minutesMatch = raw.match(/(\d+)\s*m/i);
    const secondsMatch = raw.match(/(\d+)\s*s/i);

    const hours = Number(hoursMatch?.[1] ?? 0);
    const minutes = Number(minutesMatch?.[1] ?? 0);
    const seconds = Number(secondsMatch?.[1] ?? 0);

    const textTotal = hours * 3600 + minutes * 60 + seconds;
    if (textTotal > 0) return textTotal;

    const asNumber = Number(raw);
    return Number.isFinite(asNumber) ? Math.max(0, asNumber) : 0;
};

const secondsToTime = (totalSeconds: number): string => {
    const safeTotal = Math.max(0, totalSeconds);
    const hours = Math.floor(safeTotal / 3600);
    const minutes = Math.floor((safeTotal % 3600) / 60);
    const seconds = safeTotal % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const formatBreakDisplay = (value?: string): string => {
    const totalSeconds = durationToSeconds(value);
    return secondsToTime(totalSeconds);
};

const getTodayLog = (data: any): any | undefined => {
    if (!Array.isArray(data?.logs) || data.logs.length === 0) return undefined;

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    return data.logs.find((log: any) => String(log?.date ?? "") === today);
};

const normalizeMonthKey = (month?: string): string | undefined => {
    if (!month) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month;
};

const hasLogsForMonth = (data: any, monthKey?: string): boolean => {
    if (!monthKey) return true;
    if (!Array.isArray(data?.logs) || data.logs.length === 0) return false;

    return data.logs.some((log: any) => String(log?.date ?? "").startsWith(monthKey));
};

const isOutTimeFilled = (value: unknown): boolean => {
    const normalized = String(value ?? "").trim().toLowerCase();
    if (!normalized) return false;
    if (normalized === "active" || normalized === "ongoing") return false;
    if (normalized === "null" || normalized === "undefined") return false;
    return true;
};

const hasOpenPunchSession = (data: any): boolean => {
    const todayLog = getTodayLog(data);
    const punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
    if (punches.length === 0) return false;

    return punches.some((entry: any) => {
        const inTime = String(entry?.inTime ?? entry?.in_time ?? "").trim();
        const outTime = entry?.outTime ?? entry?.out_time;
        return !!inTime && !isOutTimeFilled(outTime);
    });
};

const getTimeSummary = (data: any): TimeSummary => {
    const todayLog = getTodayLog(data);
    const rawBreak = todayLog?.break_hours ?? todayLog?.breakHours ?? data?.breakHours ?? data?.break_hours;

    const normalizeAndFormat = (rawValue?: any, defaultValue: string = DEFAULT_GROSS_HOURS): string => {
        const normalized = normalizeTime(rawValue);
        if (!normalized) return defaultValue;
        const seconds = durationToSeconds(normalized);
        return secondsToTime(seconds);
    };

    return {
        grossHours: normalizeAndFormat(todayLog?.gross_hours ?? todayLog?.grossHours ?? data?.grossHours ?? data?.gross_hours, DEFAULT_GROSS_HOURS),
        breakHours: normalizeAndFormat(rawBreak ?? "00:00:00", "00:00:00"),
        effectiveHours: normalizeAndFormat(todayLog?.effective_hours ?? todayLog?.effectiveHours ?? data?.effectiveHours ?? data?.effective_hours, DEFAULT_GROSS_HOURS),
        remainingHours: normalizeAndFormat(todayLog?.remaining_hours ?? todayLog?.remainingHours ?? data?.remainingHours ?? data?.remaining_hours, DEFAULT_REMAINING_HOURS),
    };
};

const isTimerRunning = (data: any): boolean => {
    const openSession = hasOpenPunchSession(data);

    if (typeof data?.isPunchedIn === "boolean") return data.isPunchedIn || openSession;
    if (typeof data?.is_punched_in === "boolean") return data.is_punched_in || openSession;

    const status = String(
        data?.lastStatus
        ?? data?.last_status
        ?? data?.status
        ?? data?.currentStatus
        ?? data?.punch_out_user_time_status
        ?? data?.attendance_status
        ?? ""
    )
        .trim()
        .toLowerCase();

    if (!status) return openSession;
    if (status.includes("punch") && status.includes("in")) return true;
    if (status.includes("clock") && status.includes("in")) return true;
    if (status === "in") return true;

    if (status.includes("out")) return false;

    return openSession;
};

export const useAttendanceHeaderTimeLog = (data: any, selectedMonth?: string) => {
    const monthKey = useMemo(() => normalizeMonthKey(selectedMonth), [selectedMonth]);
    const hasDataForMonth = useMemo(() => hasLogsForMonth(data, monthKey), [data, monthKey]);
    const baseSummary = useMemo(
        () => (hasDataForMonth ? getTimeSummary(data) : EMPTY_TIME_SUMMARY),
        [data, hasDataForMonth]
    );
    const running = useMemo(() => hasDataForMonth && isTimerRunning(data), [data, hasDataForMonth]);

    // Keep a 1s re-render pulse using react-timer-hook.
    const { totalSeconds } = useStopwatch({ autoStart: true, interval: 1000 });

    // Reset local elapsed baseline whenever server summary/status changes.
    const baselineTickStartedAt = useMemo(
        () => Date.now(),
        [
            running,
            baseSummary.grossHours,
            baseSummary.breakHours,
            baseSummary.effectiveHours,
            baseSummary.remainingHours,
        ]
    );

    const liveElapsed = useMemo(() => {
        if (!running) return 0;
        return Math.max(0, Math.floor((Date.now() - baselineTickStartedAt) / 1000));
    }, [running, baselineTickStartedAt, totalSeconds]);

    const liveSummary = useMemo<TimeSummary>(() => {
        if (!running) return baseSummary;

        const baseGrossSeconds = durationToSeconds(baseSummary.grossHours);
        const baseEffectiveSeconds = durationToSeconds(baseSummary.effectiveHours);
        const baseRemainingSeconds = durationToSeconds(baseSummary.remainingHours);

        return {
            grossHours: secondsToTime(baseGrossSeconds + liveElapsed),
            breakHours: baseSummary.breakHours,
            effectiveHours: secondsToTime(baseEffectiveSeconds + liveElapsed),
            remainingHours: secondsToTime(Math.max(0, baseRemainingSeconds - liveElapsed)),
        };
    }, [running, baseSummary, liveElapsed]);

    return { liveSummary };
};
