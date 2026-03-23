import { useMemo } from "react";
import { useStopwatch } from "react-timer-hook";

const DEFAULT_GROSS_HOURS = "00:00:00";
const DEFAULT_REMAINING_HOURS = "08:30:00";
const REQUIRED_EFFECTIVE_SECONDS = 8 * 3600 + 30 * 60;
const MAX_FUTURE_PUNCH_DRIFT_SECONDS = 120;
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

const normalizeDateToYmd = (value: unknown): string | null => {
    const raw = String(value ?? "").trim();
    if (!raw) return null;

    const ymdMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymdMatch) return `${ymdMatch[1]}-${ymdMatch[2]}-${ymdMatch[3]}`;

    const dmyMatch = raw.match(/^(\d{2})-(\d{2})-(\d{4})/);
    if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;

    const parsed = new Date(raw.replace(" ", "T"));
    if (Number.isNaN(parsed.getTime())) return null;

    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

const toDateFromLogTime = (dateText: string, timeText?: unknown): Date | null => {
    const raw = String(timeText ?? "").trim();
    if (!raw) return null;

    if (/\d{4}-\d{2}-\d{2}/.test(raw) || raw.includes("T")) {
        const dt = new Date(raw.replace(" ", "T"));
        if (!Number.isNaN(dt.getTime())) return dt;
    }

    const token = raw.match(/(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm)?)/)?.[1] ?? raw;
    const normalized = normalizeTime(token);
    if (!normalized) return null;

    let hhmmss = normalized;
    const ampmMatch = normalized.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)$/);
    if (ampmMatch) {
        let hh = Number(ampmMatch[1] ?? 0);
        const mm = Number(ampmMatch[2] ?? 0);
        const ss = Number(ampmMatch[3] ?? 0);
        const ap = String(ampmMatch[4] ?? "").toUpperCase();
        if (ap === "PM" && hh !== 12) hh += 12;
        if (ap === "AM" && hh === 12) hh = 0;
        hhmmss = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    }

    const match = hhmmss.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) return null;

    const hours = Number(match[1] ?? 0);
    const minutes = Number(match[2] ?? 0);
    const seconds = Number(match[3] ?? 0);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) return null;

    const ymd = normalizeDateToYmd(dateText);
    if (!ymd) return null;
    const d = new Date(`${ymd}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    d.setHours(hours, minutes, seconds, 0);
    return d;
};

const getTodayLog = (data: any): any | undefined => {
    if (!Array.isArray(data?.logs) || data.logs.length === 0) return undefined;

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    return data.logs.find((log: any) => normalizeDateToYmd(log?.date) === today);
};

const getPunchDrivenSummary = (data: any): TimeSummary | null => {
    const todayLog = getTodayLog(data);
    const dateText = normalizeDateToYmd(todayLog?.date) ?? "";
    const punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
    if (!dateText || punches.length === 0) return null;

    const now = new Date();
    type PunchSession = { inDate: Date; outDate: Date; closed: boolean };
    const sessions = punches
        .map((entry: any) => {
            const inDate = toDateFromLogTime(dateText, entry?.inTime ?? entry?.in_time);
            if (!inDate) return null;
            const rawOut = entry?.outTime ?? entry?.out_time;
            const closed = isOutTimeFilled(rawOut);
            const outDate = closed ? toDateFromLogTime(dateText, rawOut) : now;
            if (!outDate) return null;
            return { inDate, outDate, closed };
        })
        .filter((item: PunchSession | null): item is PunchSession => item !== null)
        .sort((a: PunchSession, b: PunchSession) => a.inDate.getTime() - b.inDate.getTime());

    if (sessions.length === 0) return null;

    let effectiveSeconds = 0;
    let breakSeconds = 0;
    let previousOutTime: Date | null = null;

    for (const session of sessions) {
        if (!session.closed) {
            const futureDriftSeconds = Math.floor((session.inDate.getTime() - now.getTime()) / 1000);
            if (futureDriftSeconds > MAX_FUTURE_PUNCH_DRIFT_SECONDS) {
                return null;
            }
        }

        if (previousOutTime && session.inDate.getTime() > previousOutTime.getTime()) {
            breakSeconds += Math.floor((session.inDate.getTime() - previousOutTime.getTime()) / 1000);
        }

        const sessionSeconds = Math.floor((session.outDate.getTime() - session.inDate.getTime()) / 1000);
        if (sessionSeconds > 0) effectiveSeconds += sessionSeconds;

        previousOutTime = session.closed ? session.outDate : null;
    }

    const safeEffective = Math.max(0, effectiveSeconds);
    const safeBreak = Math.max(0, breakSeconds);
    const safeGross = safeEffective + safeBreak;

    return {
        grossHours: secondsToTime(safeGross),
        breakHours: secondsToTime(safeBreak),
        effectiveHours: secondsToTime(safeEffective),
        remainingHours: secondsToTime(Math.max(0, REQUIRED_EFFECTIVE_SECONDS - safeEffective)),
    };
};

const normalizeMonthKey = (month?: string): string | undefined => {
    if (!month) return undefined;
    return /^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month;
};

const hasLogsForMonth = (data: any, monthKey?: string): boolean => {
    if (!monthKey) return true;
    if (!Array.isArray(data?.logs) || data.logs.length === 0) return false;

    return data.logs.some((log: any) => {
        const normalized = normalizeDateToYmd(log?.date);
        return !!normalized && normalized.startsWith(monthKey);
    });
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

    const punchDrivenSummary = useMemo(
        () => (hasDataForMonth ? getPunchDrivenSummary(data) : null),
        [data, hasDataForMonth, totalSeconds]
    );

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
        if (punchDrivenSummary) return punchDrivenSummary;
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
    }, [running, baseSummary, liveElapsed, punchDrivenSummary]);

    return { liveSummary };
};
