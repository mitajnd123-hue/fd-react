import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery } from "@tanstack/react-query";
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import type { PopoverPos } from "./interface/attendanceLogInterface";

const LOG_DETAILS_API_PATH = API_ENDPOINTS.ATTENDANCE.LOG_DETAILS;

const getHeaders = () => {
	const token = getAccessToken() || "";
	return {
		"Content-Type": "application/json",
		Authorization: `Bearer ${token}`,
	};
};

type CalculatePopoverPosOptions = {
	preferLeft?: boolean;
	width?: number;
	gap?: number;
	margin?: number;
};

// Keep popover inside viewport while supporting side preference near the eye trigger.
export const calculatePopoverPos = (
	rect: DOMRect,
	entriesCount: number,
	options?: CalculatePopoverPosOptions
): PopoverPos => {
	const gap = options?.gap ?? 12;
	const width = options?.width ?? 360;
	const margin = options?.margin ?? 8;
	const preferLeft = options?.preferLeft ?? false;

	const viewportHeight = window.innerHeight;
	const viewportWidth = window.innerWidth;
	const MODAL_HEIGHT = 392;
	const estimatedHeight = Math.min(MODAL_HEIGHT, viewportHeight - 24);
	const leftCandidate = rect.left - gap - width;
	const rightCandidate = rect.right + gap;

	let left: number;
	if (preferLeft && leftCandidate >= margin) {
		left = leftCandidate;
	} else if (rightCandidate + width <= viewportWidth - margin) {
		left = rightCandidate;
	} else {
		left = leftCandidate >= margin ? leftCandidate : rightCandidate;
	}

	left = Math.max(margin, Math.min(left, viewportWidth - width - margin));
	const spaceBelow = viewportHeight - rect.bottom - margin;
	const hasTightBottomSpace = spaceBelow < estimatedHeight * 0.4;
	const preferredTop = hasTightBottomSpace
		? rect.bottom - estimatedHeight - gap
		: rect.top - 12;
	const maxTop = viewportHeight - estimatedHeight - margin;
	const top = Math.max(margin, Math.min(preferredTop, maxTop));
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
