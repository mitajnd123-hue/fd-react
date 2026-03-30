import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";

const LOG_DETAILS_API_PATH = API_ENDPOINTS.ATTENDANCE.LOG_DETAILS;

const getHeaders = () => {
	const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : "";
	return {
		"Content-Type": "application/json",
		Authorization: `Bearer ${token}`,
	};
};

type PopoverPos = {
	top: number;
	left: number;
};

// Keep popover inside viewport while preferring right-side placement.
export const calculatePopoverPos = (rect: DOMRect, entriesCount: number): PopoverPos => {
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

// Hook to fetch attendance log details for a specific date, with support for encryption and optimized refetching.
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
