
// Barrel re-exports for AttendanceLogTable and other consumers

export { mapLogToRow, computeStats, getHintClassName, hasLogsForRow, rowStyle, statusMeta } from "./useLogTable.utils";
export type { MonthItem, MonthTab, PunchEntry, Row, Status } from "./useLogTable.utils";

import { useEffect, useMemo, useRef, useState } from "react";
import { calculatePopoverPos, useAttendanceLogDetails } from "./useLogDetail";
import { mapLogToRow, computeStats } from "./useLogTable.utils";
import type { Row, MonthItem, MonthTab, PunchEntry } from "./useLogTable.utils";

type PopoverPos = {
	top: number;
	left: number;
};

const toSecondsOfDay = (time: string): number => {
	const match = time.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)$/i);
	if (!match) return -1;

	let hours = Number(match[1]);
	const minutes = Number(match[2]);
	const seconds = Number(match[3]);
	const meridiem = match[4].toUpperCase();

	if (hours === 12) {
		hours = 0;
	}
	if (meridiem === "PM") {
		hours += 12;
	}

	return hours * 3600 + minutes * 60 + seconds;
};

const sortPunchEntriesDesc = (entries: PunchEntry[]): PunchEntry[] => {
	return [...entries].sort((a, b) => toSecondsOfDay(a.inTime) - toSecondsOfDay(b.inTime));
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

export const useAttendanceLogTable = (params: {
	months?: MonthItem[];
	selectedMonth?: string | null;
	onMonthChange?: (monthYear: string) => void;
	summary?: any;
}) => {
	const { months, selectedMonth, onMonthChange, summary } = params;

	const computedTabs = useMemo(() => buildMonthTabs(months), [months]);
	const [activeMonth, setActiveMonth] = useState<string>(() => selectedMonth ?? computedTabs[0]?.value ?? "");

	// Merge all logic for syncing and cleaning up in a single useEffect
	useEffect(() => {
		// Sync activeMonth with selectedMonth and computedTabs
		const hasSelectedMonth = !!selectedMonth && computedTabs.some((tab) => tab.value === selectedMonth);
		const hasActiveInTabs = !!activeMonth && computedTabs.some((tab) => tab.value === activeMonth);

		if (hasSelectedMonth && selectedMonth !== activeMonth) {
			setActiveMonth(selectedMonth as string);
			return;
		}

		if (!hasActiveInTabs && computedTabs.length > 0) {
			setActiveMonth(computedTabs[0].value);
		}

		// Cleanup popover timers on unmount
		return () => {
			clearPopTimers();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedMonth, computedTabs, activeMonth]);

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

	// Removed redundant useEffect for cleanup; merged above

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
		if (row?.punches && row.punches.length > 0) return sortPunchEntriesDesc(row.punches);

		// Fallback to API details when row punches are not available locally.
		if (fetchedDetails?.logs) return sortPunchEntriesDesc(fetchedDetails.logs);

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
		if (!monthYear || monthYear === activeMonth) {
			return;
		}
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


