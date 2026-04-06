
import { useMemo, useEffect, useRef } from "react";
import { useStopwatch } from "react-timer-hook";
import type { TimeSummary } from "./interface/attendanceTimeInterface";

const D_GROSS = "00:00:00";
const D_REM   = "08:30:00";
const REQ_SEC = 8 * 3600 + 30 * 60;

const EMPTY: TimeSummary = { grossHours: D_GROSS, breakHours: D_GROSS, effectiveHours: D_GROSS, remainingHours: D_GROSS };

const normalizeTime = (timeStr?: string): string | undefined => {
    if (!timeStr) return undefined;
    const trimmed = timeStr.trim();
    if (!trimmed || trimmed === "-" || trimmed.toLowerCase() === "null") return undefined;
    return /^\d{1,2}:\d{2}$/.test(trimmed) ? `${trimmed}:00` : trimmed;
};

const parseSeconds = (v?: string): number => {
    const input = String(v ?? "").trim();
    if (!input) return 0;
    const colon = input.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (colon) return +colon[1] * 3600 + +colon[2] * 60 + +(colon[3] ?? 0);
    const hours = +(input.match(/(\d+)\s*h/i)?.[1] ?? 0);
    const minutes = +(input.match(/(\d+)\s*m/i)?.[1] ?? 0);
    const seconds = +(input.match(/(\d+)\s*s/i)?.[1] ?? 0);
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    if (totalSeconds > 0) return totalSeconds;
    const numValue = Number(input);
    return Number.isFinite(numValue) ? Math.max(0, numValue) : 0;
};

const secondsToTime = (totalSecs: number): string => {
    totalSecs = Math.max(0, totalSecs);
    return [Math.floor(totalSecs / 3600), Math.floor((totalSecs % 3600) / 60), totalSecs % 60]
        .map(num => String(num).padStart(2, "0"))
        .join(":");
};

const normalizeDateToYmd = (v: unknown): string | null => {
    const rawStr = String(v ?? "").trim();
    if (!rawStr) return null;
    const ymd = rawStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
    const dmy = rawStr.match(/^(\d{2})-(\d{2})-(\d{4})/);
    if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
    const dateObj = new Date(rawStr.replace(" ", "T"));
    return Number.isNaN(dateObj.getTime())
        ? null
        : `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
};

const todayYmd = (): string => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const toDateFromLogTime = (dateText: string, timeText?: unknown): Date | null => {
    const rawTime = String(timeText ?? "").trim();
    if (!rawTime) return null;
    if (/\d{4}-\d{2}-\d{2}/.test(rawTime) || rawTime.includes("T")) {
        const dt = new Date(rawTime.replace(" ", "T"));
        if (!Number.isNaN(dt.getTime())) return dt;
    }
    const timeComponent = rawTime.match(/(\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?)/i)?.[1] ?? rawTime;
    const normalized = normalizeTime(timeComponent);
    if (!normalized) return null;
    let timeStr = normalized;
    const ampmMatch = normalized.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)$/i);
    if (ampmMatch) {
        let hours = +ampmMatch[1], minutes = +ampmMatch[2], seconds = +(ampmMatch[3] ?? 0), meridiem = ampmMatch[4].toUpperCase();
        if (meridiem === "PM" && hours !== 12) hours += 12;
        if (meridiem === "AM" && hours === 12) hours = 0;
        timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    const timeMatch = timeStr.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!timeMatch) return null;
    const ymd = normalizeDateToYmd(dateText);
    if (!ymd) return null;
    const dateObj = new Date(`${ymd}T00:00:00`);
    if (Number.isNaN(dateObj.getTime())) return null;
    dateObj.setHours(+timeMatch[1], +timeMatch[2], +(timeMatch[3] ?? 0), 0);
    return dateObj;
};

const getTodayLog = (data: any) => {
    if (!Array.isArray(data?.logs) || !data.logs.length) return undefined;
    const today = todayYmd();
    return data.logs.find((log: any) => normalizeDateToYmd(log?.date) === today);
};

const getTodayPunches = (data: any): any[] => {
    const todayLog = getTodayLog(data);
    return Array.isArray(todayLog?.punches) ? todayLog.punches : [];
};

const getOpenPunchFromLog = (todayLog: any) => {
    const punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
    return punches.find((punchEntry: any) => {
        const inTime = String(punchEntry?.inTime ?? punchEntry?.in_time ?? "").trim();
        return !!inTime && !isOutTimeFilled(punchEntry?.outTime ?? punchEntry?.out_time);
    });
};

const isOutTimeFilled = (v: unknown): boolean => {
    const n = String(v ?? "").trim().toLowerCase();
    return !!n && !["active", "ongoing", "null", "undefined"].includes(n);
};

const hasOpenPunchSession = (data: any): boolean =>
    getTodayPunches(data).some((punchEntry: any) => {
        const inTime = String(punchEntry?.inTime ?? punchEntry?.in_time ?? "").trim();
        return !!inTime && !isOutTimeFilled(punchEntry?.outTime ?? punchEntry?.out_time);
    });

const normalizeMonthKey = (month?: string): string | undefined =>
    month ? (/^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month) : undefined;

const hasLogsForMonth = (data: any, monthKey?: string): boolean => {
    if (!monthKey) return true;
    if (!Array.isArray(data?.logs) || !data.logs.length) return false;
    return data.logs.some((log: any) => {
        const logDate = normalizeDateToYmd(log?.date);
        return !!logDate && logDate.startsWith(monthKey);
    });
};

const getTimeSummary = (data: any): TimeSummary => {
    const todayLog = getTodayLog(data);
    const normalizeValue = (value?: any, fallback: string = D_GROSS): string => {
        const normalized = normalizeTime(value);
        return normalized ? secondsToTime(parseSeconds(normalized)) : fallback;
    };
    return {
        grossHours:     normalizeValue(todayLog?.gross_hours     ?? todayLog?.grossHours     ?? data?.grossHours     ?? data?.gross_hours),
        breakHours:     normalizeValue(todayLog?.break_hours     ?? todayLog?.breakHours     ?? data?.breakHours     ?? data?.break_hours),
        effectiveHours: normalizeValue(todayLog?.effective_hours ?? todayLog?.effectiveHours ?? data?.effectiveHours ?? data?.effective_hours),
        remainingHours: normalizeValue(todayLog?.remaining_hours ?? todayLog?.remainingHours ?? data?.remainingHours ?? data?.remaining_hours, D_REM),
    };
};

const getTimeSummaryFromLog = (todayLog: any): TimeSummary => {
    const normalizeValue = (value?: any, fallback: string = D_GROSS): string => {
        const normalized = normalizeTime(value);
        return normalized ? secondsToTime(parseSeconds(normalized)) : fallback;
    };
    return {
        grossHours: normalizeValue(todayLog?.gross_hours ?? todayLog?.grossHours),
        breakHours: normalizeValue(todayLog?.break_hours ?? todayLog?.breakHours),
        effectiveHours: normalizeValue(todayLog?.effective_hours ?? todayLog?.effectiveHours),
        remainingHours: normalizeValue(todayLog?.remaining_hours ?? todayLog?.remainingHours, D_REM),
    };
};

const isEmptySummary = (summary: TimeSummary): boolean =>
    summary.grossHours === D_GROSS &&
    summary.breakHours === D_GROSS &&
    summary.effectiveHours === D_GROSS &&
    summary.remainingHours === D_GROSS;

const isTimerRunning = (data: any): boolean => {
    const openSession = hasOpenPunchSession(data);
    if (typeof data?.isPunchedIn      === "boolean") return data.isPunchedIn      || openSession;
    if (typeof data?.is_punched_in    === "boolean") return data.is_punched_in    || openSession;
    const statusText = String(
        data?.lastStatus ?? data?.last_status ?? data?.status ?? data?.currentStatus ??
        data?.punch_out_user_time_status ?? data?.attendance_status ?? ""
    ).trim().toLowerCase();
    if (!statusText) return openSession;
    if ((statusText.includes("punch") || statusText.includes("clock")) && statusText.includes("in")) return true;
    if (statusText === "in")          return true;
    if (statusText.includes("out"))   return false;
    return openSession;
};

const computePunchSummary = (todayLog: any): TimeSummary | null => {
    if (!todayLog) return null;
    const dateText = normalizeDateToYmd(todayLog.date) ?? "";
    const punches  = Array.isArray(todayLog.punches) ? todayLog.punches : [];
    if (!dateText || !punches.length) return null;

    const now = new Date();
    const sessions = punches
        .map((punchEntry: any) => {
            const inDate = toDateFromLogTime(dateText, punchEntry?.inTime ?? punchEntry?.in_time);
            if (!inDate) return null;
            const rawOut  = punchEntry?.outTime ?? punchEntry?.out_time;
            const outDate = isOutTimeFilled(rawOut)
                ? (toDateFromLogTime(dateText, rawOut) ?? inDate)
                : now;
            return { inDate, outDate };
        })
        .filter(Boolean)
        .sort((a: any, b: any) => a.inDate.getTime() - b.inDate.getTime());

    if (!sessions.length) return null;

    let effectiveSeconds = 0, breakSeconds = 0;
    for (let idx = 0; idx < sessions.length; idx++) {
        const session = sessions[idx];
        effectiveSeconds += Math.max(0, Math.floor((session.outDate.getTime() - session.inDate.getTime()) / 1000));
        if (idx > 0) {
            breakSeconds += Math.max(0, Math.floor((session.inDate.getTime() - sessions[idx - 1].outDate.getTime()) / 1000));
        }
    }

    return {
        grossHours:     secondsToTime(effectiveSeconds + breakSeconds),
        breakHours:     secondsToTime(breakSeconds),
        effectiveHours: secondsToTime(effectiveSeconds),
        remainingHours: secondsToTime(Math.max(0, REQ_SEC - effectiveSeconds)),
    };
};

export const useAttendanceTimerSummary = (data: any, selectedMonth?: string) => {
    const monthKey = useMemo(() => normalizeMonthKey(selectedMonth), [selectedMonth]);
    const hasData  = useMemo(() => hasLogsForMonth(data, monthKey), [data, monthKey]);
    const base     = useMemo(() => (hasData ? getTimeSummary(data) : EMPTY), [data, hasData]);

    const todayLog = useMemo(() => getTodayLog(data), [data]);
    const cachedTodayLogRef = useRef<any>(null);
    const cachedRunningRef = useRef(false);
    const cachedSummaryRef = useRef<TimeSummary>(EMPTY);

    useEffect(() => {
        if (todayLog) cachedTodayLogRef.current = todayLog;
    }, [todayLog]);

    const timerLog = todayLog ?? cachedTodayLogRef.current;
    const currentRunning = useMemo(() => !!todayLog && isTimerRunning(data), [data, todayLog]);

    useEffect(() => {
        if (todayLog) cachedRunningRef.current = currentRunning;
    }, [todayLog, currentRunning]);

    const running = todayLog ? currentRunning : cachedRunningRef.current;

    const { totalSeconds, reset } = useStopwatch({ autoStart: running, interval: 1000 });

    const punchSessionKey = useMemo(() => {
        if (!timerLog) return "no-current-log";
        const openPunch = getOpenPunchFromLog(timerLog);
        return openPunch ? String(openPunch.inTime ?? openPunch.in_time ?? "") || "open" : "stopped";
    }, [timerLog]);

    useEffect(() => { reset(); }, [punchSessionKey, reset]);

    const punchSummary = useMemo(() => (timerLog ? computePunchSummary(timerLog) : null), [timerLog, running, totalSeconds]);
    const timerBaseSummary = useMemo(() => (timerLog ? getTimeSummaryFromLog(timerLog) : null), [timerLog]);

    const liveSummary = useMemo<TimeSummary>(() => {
        if (punchSummary) {
            cachedSummaryRef.current = punchSummary;
            return punchSummary;
        }
        if (timerBaseSummary) {
            cachedSummaryRef.current = timerBaseSummary;
            return timerBaseSummary;
        }
        if (!isEmptySummary(cachedSummaryRef.current)) return cachedSummaryRef.current;
        return base;
    }, [punchSummary, timerBaseSummary, base]);

    return { liveSummary };
};
