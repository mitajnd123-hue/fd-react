import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { useAttendanceLogDetails } from "./useLogDetail";
import type { CustomPunchPayload } from "./interface/attendancePunchInterface";
import { getAccessToken } from "@/utils/auth";
import { ATTENDANCE_SUMMARY_QUERY_ROOT, getAttendanceSummaryQueryKey } from "./useAttendance";

const CUSTOM_PUNCH_FORM_STORAGE_KEY = "attendance_custom_punch_form";
const CUSTOM_PUNCH_API_PATH = API_ENDPOINTS.ATTENDANCE.CUSTOM_PUNCH_IN_OUT;

const getHeaders = () => {
	const token = getAccessToken() || "";
	return {
		"Content-Type": "application/json",
		Authorization: `Bearer ${token}`,
	};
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
	const d = new Date(dateTime.replace(" ", "T"));
	if (Number.isNaN(d.getTime())) return null;
	return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const getAmPmFromTime = (time24: string): "" | "AM" | "PM" => {
	const match = time24.match(/^(\d{1,2}):(\d{2})$/);
	if (!match) return "";

	const hours = Number(match[1]);
	if (!Number.isFinite(hours) || hours < 0 || hours > 23) return "";
	return hours >= 12 ? "PM" : "AM";
};

// Restore form state from localStorage or return defaults.
// For SSR safety, return the fallback immediately and load saved values on client mount.
const getInitialFormState = (todayDate: string): { date: string; time: string } => {
	const fallback = getCurrentLocalDateTime();
	return { date: todayDate, time: fallback.localTime };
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

export const useAttendanceCustomPunch = () => {
	const queryClient = useQueryClient();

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
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["attendance-log-details", variables.date], refetchType: "all" }),
				queryClient.invalidateQueries({ queryKey: getAttendanceSummaryQueryKey(variables.date), refetchType: "all" }),
				queryClient.invalidateQueries({ queryKey: ATTENDANCE_SUMMARY_QUERY_ROOT, refetchType: "all" }),
			]);
		},
	});
};

// Manage custom punch form state, validation, storage, and submission.
export const useAttendanceCustomPunchForm = () => {
	const { localDate: todayDate, localTime: nowTime } = getCurrentLocalDateTime();
	const initialFormState = useMemo(() => getInitialFormState(todayDate), [todayDate]);

	const [punchType, setPunchType] = useState<"in" | "out">("in");
	const [date, setDate] = useState(() => initialFormState.date);
	// Default time with seconds
	const normalizeToHHMMSS = (val: string) => {
		if (/^\d{2}:\d{2}$/.test(val)) return val + ':00';
		if (/^\d{2}:\d{2}:\d{2}$/.test(val)) return val;
		return '';
	};
	const [time, setTime] = useState(() => normalizeToHHMMSS(initialFormState.time));
	const [message, setMessage] = useState("");

	// On client mount, attempt to restore saved form state from localStorage.
	useEffect(() => {
		if (typeof window === "undefined") return;
		try {
			const savedRaw = localStorage.getItem(CUSTOM_PUNCH_FORM_STORAGE_KEY);
			if (!savedRaw) return;

			const saved = JSON.parse(savedRaw) as { date?: string; time?: string };
			const isDateValid = !!saved?.date && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) && saved.date <= todayDate;
			const isTimeValid = !!saved?.time && /^\d{2}:\d{2}$/.test(saved.time);

			if (isDateValid && saved.date) setDate(saved.date);
			if (isTimeValid && saved.time) setTime(normalizeToHHMMSS(saved.time));
		} catch {
			// ignore parse errors
		}
	}, [todayDate]);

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

	// For AM/PM display, use only HH:mm
	const amPm = useMemo(() => getAmPmFromTime(time.slice(0, 5)), [time]);

	const isPunchInNext = punchType === "in";
	const nextActionTitle = isPunchInNext ? "Next Action: Punch In" : "Next Action: Punch Out";
	const nextActionHint = isPunchInNext
		? "Note: You are currently punched out. Click Punch In to start a new session."
		: "Note: You are currently punched in. Click Punch Out to close the active session.";

	// --- Punch time validation logic ---
	const [validationMessage, setValidationMessage] = useState<string>("");
	const [isTimeValid, setIsTimeValid] = useState(true);

	useEffect(() => {
		// Normalize time to HH:mm:ss
		const normTime = normalizeToHHMMSS(time);
		if (!/^\d{2}:\d{2}:\d{2}$/.test(normTime)) {
			setIsTimeValid(false);
			setValidationMessage("Invalid time format. Use HH:mm:ss");
			return;
		}

		// Prevent future time if today
		if (date === todayDate && normTime > nowTime + ':59') {
			setIsTimeValid(false);
			setValidationMessage("You cannot select a future time.");
			return;
		}

		// Get logs for the day (filter by selected date)
		const logs = Array.isArray(dayLogsData?.logs) ? dayLogsData.logs : [];

		// Find the latest punch of the opposite type ON THE SAME DATE
		// Find the latest punch (in or out) for the selected date
		let lastPunchDateTime: string | null = null;
		logs.forEach((entry: any) => {
			// Check inTime
			if (entry.inTime) {
				const inDate = entry.inTime.slice(0, 10);
				const inDateTime = `${inDate}T${entry.inTime.slice(11, 19)}`;
				if (inDate === date) {
					if (!lastPunchDateTime || new Date(inDateTime) > new Date(lastPunchDateTime)) {
						lastPunchDateTime = inDateTime;
					}
				}
			}
			// Check outTime
			if (entry.outTime) {
				const outDate = entry.outTime.slice(0, 10);
				const outDateTime = `${outDate}T${entry.outTime.slice(11, 19)}`;
				if (outDate === date) {
					if (!lastPunchDateTime || new Date(outDateTime) > new Date(lastPunchDateTime)) {
						lastPunchDateTime = outDateTime;
					}
				}
			}
		});
		// Only use localStorage punch time for today, not for previous dates
		let lastGlobalPunchDateTime = null;
		if (typeof window !== "undefined") {
			const lastPunchLS = localStorage.getItem("attendance_last_punch_datetime");
			if (lastPunchLS) {
				lastGlobalPunchDateTime = lastPunchLS;
				// For today, keep as before
				if (date === todayDate) {
					const [lsDate] = lastPunchLS.split("T");
					if (lsDate === date) {
						if (!lastPunchDateTime || new Date(lastPunchLS) > new Date(lastPunchDateTime)) {
							lastPunchDateTime = lastPunchLS;
						}
					}
				}
			}
		}

		// Compare as Date objects for strictness (+1 second rule, only for same date)
		if (lastPunchDateTime) {
			const selected = new Date(`${date}T${normTime}`);
			const last = new Date(lastPunchDateTime);
			const minAllowed = new Date(last.getTime() + 1000); // +1 second
			if (selected < minAllowed) {
				setIsTimeValid(false);
				setValidationMessage(
					`Punch time must be at least 1 second after the last punch (${lastPunchDateTime.slice(11, 19)}). Please select a time strictly after the previous punch.`
				);
				return;
			}
		}
		// Prevent adding a punch on a previous date if the last punch is on a later date
		if (lastGlobalPunchDateTime) {
			const lastGlobalDate = lastGlobalPunchDateTime.split('T')[0];
			if (date < lastGlobalDate) {
				setIsTimeValid(false);
				setValidationMessage(
					`You cannot add a punch for ${date} because your last punch was on a later date (${lastGlobalDate}).`
				);
				return;
			}
		}

		setIsTimeValid(true);
		setValidationMessage("");
	}, [time, date, todayDate, nowTime, punchType, dayLogsData]);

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

			// Save last punch datetime to localStorage for robustness
			if (typeof window !== "undefined") {
				const punchDateTime = `${date}T${time}`;
				localStorage.setItem("attendance_last_punch_datetime", punchDateTime);
			}

			const workingSessionTime = response?.workingSessionTime ? ` | Session: ${response.workingSessionTime}` : "";
			setMessage(`${punchType === "in" ? "Punch in" : "Punch out"} saved successfully${workingSessionTime}`);
			// Punch type is updated by the useEffect that watches nextAllowedPunchType
			// (derived from dayLogsData). No optimistic toggle here — server state wins.
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Failed to process punch");
		}
	};

	// Expose setTime for both onChange and onBlur
	const setTimeWithValidation = (val: string) => setTime(normalizeToHHMMSS(val));
	return {
		punchType, date, time, amPm, message, isPending: customPunchMutation.isPending, todayDate, isPunchInNext, nextActionTitle,
		nextActionHint, setDate, setTime: setTimeWithValidation, handleSubmit, isTimeValid, validationMessage
	};
};
