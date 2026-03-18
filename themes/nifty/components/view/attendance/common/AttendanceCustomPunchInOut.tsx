import React, { JSX, useEffect, useMemo, useState } from "react";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import { useTranslations } from "next-intl";
import { useAttendanceCustomPunch, useAttendanceLogDetails } from "@/hooks/useAttendance";

const CUSTOM_PUNCH_FORM_STORAGE_KEY = "attendance_custom_punch_form";

// Utility function to get current local date and time in the required formats
function getCurrentLocalDateTime() {
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const localTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return { localDate, localTime };
}

function toInputTime(dateTime?: string) {
    if (!dateTime) return null;
    const d = new Date(dateTime.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return null;
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function getInitialFormState(todayDate: string): { date: string; time: string } {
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
}

export default function AttendanceCustomPunchInOut(): JSX.Element {
    const t = useTranslations();
    const todayDate = getCurrentLocalDateTime().localDate;
    const initialFormState = useMemo(() => getInitialFormState(todayDate), [todayDate]);
    const [punchType, setPunchType] = useState("in");
    const [date, setDate] = useState(() => initialFormState.date);
    const [time, setTime] = useState(() => initialFormState.time);
    const [message, setMessage] = useState("");
    const customPunchMutation = useAttendanceCustomPunch();
    const { data: dayLogsData } = useAttendanceLogDetails(date);

    const nextAllowedPunchType = useMemo(() => {
        const logs = Array.isArray(dayLogsData?.logs) ? dayLogsData.logs : [];
        if (logs.length === 0) {
            return "in";
        }

        const hasOpenSession = logs.some((entry: { outTime?: string | null }) => !entry?.outTime);
        return hasOpenSession ? "out" : "in";
    }, [dayLogsData]);

    useEffect(() => {
        setPunchType(nextAllowedPunchType);
    }, [nextAllowedPunchType]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        localStorage.setItem(CUSTOM_PUNCH_FORM_STORAGE_KEY, JSON.stringify({ date, time }));
    }, [date, time]);

    const isPunchInNext = punchType === "in";
    const nextActionTitle = isPunchInNext ? "Next Action: Punch In" : "Next Action: Punch Out";
    const nextActionHint = isPunchInNext
        ? "Note: You are currently punched out. Click Punch In to start a new session."
        : "Note: You are currently punched in. Click Punch Out to close the active session.";

    async function handleSubmit() {
        try {
            setMessage("");
            const response = await customPunchMutation.mutateAsync({
                punchType: punchType as "in" | "out",
                date,
                time,
            });

            const persistedTime = toInputTime(response?.currentPunchTime)
                || (punchType === "in" ? toInputTime(response?.firstPunchIn) : toInputTime(response?.lastPunchOut));

            if (persistedTime) {
                setTime(persistedTime);
            }

            const workingSessionTime = response?.workingSessionTime ? ` | Session: ${response.workingSessionTime}` : "";
            setMessage(`${punchType === "in" ? "Punch in" : "Punch out"} saved successfully${workingSessionTime}`);
            setPunchType((current) => (current === "in" ? "out" : "in"));
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Failed to process punch");
        }
    }
    return (
        <>
            <PageHeader
                title={t('followBack.me.punch-in-out')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.attendance'), url: '/attendance', active: true },
                    { label: t('followBack.me.punch-in-out'), active: true }
                ]}
            />
            <div className="card mb-4">
                <div className="card-header">
                    <h5 className="card-title mb-0 justify-content-center d-flex fw-bold fs-2">Custom Punch In/Out</h5>
                </div>
                <div className="card-body">
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className={`alert ${isPunchInNext ? "alert-success" : "alert-danger"} py-2 mb-3`} role="alert">
                            <div className="fw-semibold">{nextActionTitle}</div>
                            <div className="small">{nextActionHint}</div>
                        </div>

                        <div className="row g-3 mt-2 align-items-end">
                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Punch Type</label>
                                <select
                                    className="form-select"
                                    value={punchType}
                                    disabled
                                >
                                    <option value="in">Punch In</option>
                                    <option value="out">Punch Out</option>
                                </select>
                            </div>

                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={date}
                                    max={todayDate}
                                    onChange={(e) => {
                                        const selectedDate = e.target.value;
                                        if (selectedDate <= todayDate) {
                                            setDate(selectedDate);
                                            setTime(getCurrentLocalDateTime().localTime);
                                        }
                                    }}
                                />
                            </div>

                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Time</label>
                                <input
                                    type="time"
                                    className="form-control"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                />
                            </div>

                            <div className="col-lg-3 col-md-6 d-grid">
                                <label className="form-label d-none d-md-block">&nbsp;</label>
                                <button
                                    type="button"
                                    className={`btn ${isPunchInNext ? "btn-success" : "btn-danger"}`}
                                    onClick={handleSubmit}
                                    disabled={customPunchMutation.isPending}
                                >
                                    {customPunchMutation.isPending ? "Saving..." : isPunchInNext ? "Punch In" : "Punch Out"}
                                </button>
                            </div>
                        </div>
                        {message ? <div className="mt-3 small">{message}</div> : null}
                    </form>

                </div>
            </div>
        </>
    );
}
