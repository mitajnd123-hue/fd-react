
import { useMemo, useEffect } from "react";
import { useStopwatch } from "react-timer-hook";

export type TimeSummary = {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
};

const D_GROSS = "00:00:00", D_REM = "08:30:00", REQ_SEC = 8 * 3600 + 30 * 60, MAX_DRIFT = 120;
const EMPTY: TimeSummary = { grossHours: D_GROSS, breakHours: D_GROSS, effectiveHours: D_GROSS, remainingHours: D_GROSS };

const normalizeTime = (t?: string) => {
    if (!t) return undefined;
    const s = String(t).trim();
    if (s === "-" || s === "" || s.toLowerCase() === "null") return undefined;
    return /^\d{2}:\d{2}$/.test(s) ? `${s}:00` : s;
};

const durationToSeconds = (v?: string): number => {
    const r = String(v ?? "").trim();
    const h = +(r.match(/(\d+)\s*h/i)?.[1] ?? 0), m = +(r.match(/(\d+)\s*m/i)?.[1] ?? 0), s = +(r.match(/(\d+)\s*s/i)?.[1] ?? 0);
    const total = h * 3600 + m * 60 + s;
    if (total > 0) return total;
    const n = Number(r);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
};

const secondsToTime = (s: number) => {
    s = Math.max(0, s);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const normalizeDateToYmd = (v: unknown): string | null => {
    const r = String(v ?? "").trim();
    if (!r) return null;
    const ymd = r.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
    const dmy = r.match(/^(\d{2})-(\d{2})-(\d{4})/);
    if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
    const d = new Date(r.replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const toDateFromLogTime = (dateText: string, timeText?: unknown): Date | null => {
    const raw = String(timeText ?? "").trim();
    if (!raw) return null;
    if (/\d{4}-\d{2}-\d{2}/.test(raw) || raw.includes("T")) {
        const dt = new Date(raw.replace(" ", "T"));
        if (!Number.isNaN(dt.getTime())) return dt;
    }
    const token = raw.match(/(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm)?)/)?.[1] ?? raw;
    const norm = normalizeTime(token);
    if (!norm) return null;
    let hhmmss = norm;
    const ampm = norm.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)$/);
    if (ampm) {
        let hh = +ampm[1], mm = +ampm[2], ss = +ampm[3] || 0, ap = ampm[4].toUpperCase();
        if (ap === "PM" && hh !== 12) hh += 12;
        if (ap === "AM" && hh === 12) hh = 0;
        hhmmss = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    }
    const match = hhmmss.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) return null;
    const h = +match[1], m = +match[2], s = +match[3] || 0;
    if (![h, m, s].every(Number.isFinite)) return null;
    const ymd = normalizeDateToYmd(dateText);
    if (!ymd) return null;
    const d = new Date(`${ymd}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    d.setHours(h, m, s, 0);
    return d;
};

const getTodayLog = (data: any) => {
    if (!Array.isArray(data?.logs) || !data.logs.length) return undefined;
    const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return data.logs.find((log: any) => normalizeDateToYmd(log?.date) === today);
};

const isOutTimeFilled = (v: unknown) => {
    const n = String(v ?? "").trim().toLowerCase();
    return !!n && !["active", "ongoing", "null", "undefined"].includes(n);
};

const getPunchDrivenSummary = (data: any): TimeSummary | null => {
    const todayLog = getTodayLog(data), dateText = normalizeDateToYmd(todayLog?.date) ?? "", punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
    if (!dateText || !punches.length) return null;
    const now = new Date();
    let eff = 0, brk = 0, prevOut: Date | null = null;
    const sessions = punches.map((e: any) => {
        const inDate = toDateFromLogTime(dateText, e?.inTime ?? e?.in_time);
        if (!inDate) return null;
        const rawOut = e?.outTime ?? e?.out_time, closed = isOutTimeFilled(rawOut);
        const outDate = closed ? toDateFromLogTime(dateText, rawOut) : now;
        if (!outDate) return null;
        return { inDate, outDate, closed };
    }).filter(Boolean).sort((a: any, b: any) => a.inDate.getTime() - b.inDate.getTime());
    if (!sessions.length) return null;
    for (const s of sessions) {
        if (!s.closed && Math.floor((s.inDate.getTime() - now.getTime()) / 1000) > MAX_DRIFT) return null;
        if (prevOut && s.inDate.getTime() > prevOut.getTime()) brk += Math.floor((s.inDate.getTime() - prevOut.getTime()) / 1000);
        const sec = Math.floor((s.outDate.getTime() - s.inDate.getTime()) / 1000);
        if (sec > 0) eff += sec;
        prevOut = s.closed ? s.outDate : null;
    }
    const safeEff = Math.max(0, eff), safeBrk = Math.max(0, brk), safeGross = safeEff + safeBrk;
    return {
        grossHours: secondsToTime(safeGross),
        breakHours: secondsToTime(safeBrk),
        effectiveHours: secondsToTime(safeEff),
        remainingHours: secondsToTime(Math.max(0, REQ_SEC - safeEff)),
    };
};

const normalizeMonthKey = (month?: string) => month ? (/^\d{4}-\d{2}-\d{2}$/.test(month) ? month.slice(0, 7) : month) : undefined;

const hasLogsForMonth = (data: any, monthKey?: string) => {
    if (!monthKey) return true;
    if (!Array.isArray(data?.logs) || !data.logs.length) return false;
    return data.logs.some((log: any) => {
        const n = normalizeDateToYmd(log?.date);
        return !!n && n.startsWith(monthKey);
    });
};

const hasOpenPunchSession = (data: any) => {
    const todayLog = getTodayLog(data), punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
    return punches.length > 0 && punches.some((e: any) => {
        const inTime = String(e?.inTime ?? e?.in_time ?? "").trim(), outTime = e?.outTime ?? e?.out_time;
        return !!inTime && !isOutTimeFilled(outTime);
    });
};

const getTimeSummary = (data: any): TimeSummary => {
    const todayLog = getTodayLog(data), rawBreak = todayLog?.break_hours ?? todayLog?.breakHours ?? data?.breakHours ?? data?.break_hours;
    const norm = (v?: any, d: string = D_GROSS) => {
        const n = normalizeTime(v);
        return n ? secondsToTime(durationToSeconds(n)) : d;
    };
    return {
        grossHours: norm(todayLog?.gross_hours ?? todayLog?.grossHours ?? data?.grossHours ?? data?.gross_hours, D_GROSS),
        breakHours: norm(rawBreak ?? D_GROSS, D_GROSS),
        effectiveHours: norm(todayLog?.effective_hours ?? todayLog?.effectiveHours ?? data?.effectiveHours ?? data?.effective_hours, D_GROSS),
        remainingHours: norm(todayLog?.remaining_hours ?? todayLog?.remainingHours ?? data?.remainingHours ?? data?.remaining_hours, D_REM),
    };
};

const isTimerRunning = (data: any) => {
    const open = hasOpenPunchSession(data);
    if (typeof data?.isPunchedIn === "boolean") return data.isPunchedIn || open;
    if (typeof data?.is_punched_in === "boolean") return data.is_punched_in || open;
    const status = String(
        data?.lastStatus ?? data?.last_status ?? data?.status ?? data?.currentStatus ?? data?.punch_out_user_time_status ?? data?.attendance_status ?? ""
    ).trim().toLowerCase();
    if (!status) return open;
    if ((status.includes("punch") || status.includes("clock")) && status.includes("in")) return true;
    if (status === "in") return true;
    if (status.includes("out")) return false;
    return open;
};

export const useAttendanceTimerSummary = (data: any, selectedMonth?: string) => {
    const monthKey = useMemo(() => normalizeMonthKey(selectedMonth), [selectedMonth]);
    const hasData = useMemo(() => hasLogsForMonth(data, monthKey), [data, monthKey]);
    const base = useMemo(() => (hasData ? getTimeSummary(data) : EMPTY), [data, hasData]);
    const running = useMemo(() => hasData && isTimerRunning(data), [data, hasData]);


    // Use a key that changes when punch session state changes, to force stopwatch reset
    const punchSessionKey = useMemo(() => {
        if (!hasData) return 'no-data';
        const todayLog = getTodayLog(data);
        const punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
        const openPunch = punches.find((e: any) => {
            const inTime = String(e?.inTime ?? e?.in_time ?? '').trim();
            const outTime = e?.outTime ?? e?.out_time;
            return !!inTime && !isOutTimeFilled(outTime);
        });
        if (openPunch) {
            return String(openPunch.inTime ?? openPunch.in_time ?? '') || 'open';
        }
        return 'stopped';
    }, [data, hasData, running]);

    // Use useStopwatch for per-second updates
    const { totalSeconds, reset } = useStopwatch({ autoStart: running, interval: 1000 });

    // Reset stopwatch when punchSessionKey changes (i.e., new punch-in or punch-out)
    useEffect(() => {
        reset();
    }, [punchSessionKey, reset]);

    // Helper to get punch-driven summary, optionally with live update for open session
    const punchSummary = useMemo(() => {
        if (!hasData) return null;
        // Get today's log and punches
        const todayLog = getTodayLog(data);
        const dateText = normalizeDateToYmd(todayLog?.date) ?? "";
        const punches = Array.isArray(todayLog?.punches) ? todayLog.punches : [];
        if (!dateText || !punches.length) return null;
        let eff = 0, brk = 0;
        const now = new Date();
        // Build sessions with in/out times
        const sessions = punches.map((e: any) => {
            const inDate = toDateFromLogTime(dateText, e?.inTime ?? e?.in_time);
            if (!inDate) return null;
            const rawOut = e?.outTime ?? e?.out_time;
            const closed = isOutTimeFilled(rawOut);
            let outDate: Date;
            if (closed) {
                outDate = toDateFromLogTime(dateText, rawOut) ?? inDate;
            } else {
                outDate = now;
            }
            return { inDate, outDate, closed };
        }).filter(Boolean).sort((a: any, b: any) => a.inDate.getTime() - b.inDate.getTime());
        if (!sessions.length) return null;
        // Calculate effective and break time
        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];
            // Effective time: session duration
            let sec = Math.floor((s.outDate.getTime() - s.inDate.getTime()) / 1000);
            if (sec > 0) eff += sec;
            // Break time: gap between previous out and current in
            if (i > 0) {
                const prev = sessions[i - 1];
                const gap = Math.floor((s.inDate.getTime() - prev.outDate.getTime()) / 1000);
                if (gap > 0) brk += gap;
            }
        }
        const safeEff = Math.max(0, eff), safeBrk = Math.max(0, brk), safeGross = safeEff + safeBrk;
        return {
            grossHours: secondsToTime(safeGross),
            breakHours: secondsToTime(safeBrk),
            effectiveHours: secondsToTime(safeEff),
            remainingHours: secondsToTime(Math.max(0, REQ_SEC - safeEff)),
        };
    }, [data, hasData, running, totalSeconds]);

    // If punchSummary exists, use it. If not running, use base summary.
    const liveSummary = useMemo<TimeSummary>(() => {
        if (punchSummary) return punchSummary;
        return base;
    }, [punchSummary, base]);

    return { liveSummary };
};
