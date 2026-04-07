
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { calculatePopoverPos, useAttendanceLogDetails } from "./useLogDetail";
import { mapLogToRow, computeStats, getSecondsForEntry } from "./useLogTable.utils";
import type { Row, MonthItem, MonthTab, PunchEntry, PopoverPos } from "./interface/attendanceLogInterface";
export { mapLogToRow, computeStats, getHintClassName, hasLogsForRow, rowStyle, statusMeta, getSecondsForEntry, } from "./useLogTable.utils";

const sortPunchEntriesDesc = (entries: PunchEntry[]): PunchEntry[] => {
	return [...entries].sort((a, b) => getSecondsForEntry(a) - getSecondsForEntry(b));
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
		const raw = String(summary?.selectedMonth ?? summary?.month ?? "").trim();
		const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw.slice(0, 7) : raw;
		// Return summary when months match OR when server hasn't sent a month field yet
		if (!normalized || !activeMonth || normalized === activeMonth) return summary;
		return undefined;
	}, [summary, activeMonth]);

	const rows: Row[] = useMemo(() => {
		if (!summary?.logs || summary.logs.length === 0) return [];
		const scopedLogs = activeMonth
			? summary.logs.filter((log: any) => String(log?.date ?? "").startsWith(activeMonth))
			: summary.logs;
		const summaryBreakHours = summary?.breakHours;
		return scopedLogs.map((log: any, index: number) =>
			mapLogToRow(log, index, { summaryBreakHours })
		);
	}, [summary, activeMonth]);

	const summarySettled = useMemo(() => {
		if (!activeMonth || !summary) return false;
		if (rows.some((r) => String(r.date ?? "").startsWith(activeMonth))) return true;
		const raw = String(summary?.selectedMonth ?? summary?.month ?? "").trim();
		const normalized = raw ? (/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw.slice(0, 7) : raw) : "";
		if (normalized && normalized === activeMonth) return true;
		if (!Array.isArray(summary.logs) || summary.logs.length === 0) return true;
		return false;
	}, [rows, activeMonth, summary]);

	const prevRowsRef = useRef<Row[]>([]);
	const prevStatsRef = useRef(computeStats(undefined, []));
	const stableRows = useMemo(() => {
		if (summarySettled) {
			prevRowsRef.current = rows;
			return rows;
		}
		return prevRowsRef.current;
	}, [rows, summarySettled]);
	const stats = useMemo(() => {
		if (summarySettled) {
			const next = computeStats(activeMonthSummary, rows);
			prevStatsRef.current = next;
			return next;
		}
		return prevStatsRef.current;
	}, [activeMonthSummary, rows, summarySettled]);

	const [popoverRowId, setPopoverRowId] = useState<string | null>(null);
	const [popoverPos, setPopoverPos] = useState<PopoverPos | null>(null);
	const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
	const [showHolidayList, setShowHolidayList] = useState(false);
	const activePopoverRow = useMemo(() => {
		if (!popoverRowId) return undefined;
		return rows.find((item) => item.id === popoverRowId);
	}, [popoverRowId, rows]);

	const activePopoverDate = activePopoverRow?.date ?? null;
	const needsFetch = useMemo(() => {
		if (!activePopoverDate || !popoverRowId) return false;
		return !activePopoverRow?.punches || activePopoverRow.punches.length === 0;
	}, [popoverRowId, activePopoverDate, activePopoverRow]);

	const { data: fetchedDetails, isLoading: isLoadingDetails } = useAttendanceLogDetails(needsFetch ? activePopoverDate : null);

	const popOpenTimer = useRef<number | null>(null);
	const popCloseTimer = useRef<number | null>(null);

	const clearPopTimers = useCallback(() => {
		if (popOpenTimer.current) window.clearTimeout(popOpenTimer.current);
		if (popCloseTimer.current) window.clearTimeout(popCloseTimer.current);
		popOpenTimer.current = null;
		popCloseTimer.current = null;
	}, []);

	const openPopover = useCallback((row: Row, el: HTMLElement) => {
		clearPopTimers();
		popOpenTimer.current = window.setTimeout(() => {
			const rect = el.getBoundingClientRect();
			const entriesCount = Math.max(1, row.punches?.length ?? 0);

			setPopoverRowId(row.id);
			setPopoverAnchor(el);
			setPopoverPos(calculatePopoverPos(rect, entriesCount, { preferLeft: true }));
		}, 120);
	}, [clearPopTimers]);

	const closePopover = useCallback(() => {
		clearPopTimers();

		popCloseTimer.current = window.setTimeout(() => {
			setPopoverRowId(null);
			setPopoverPos(null);
			setPopoverAnchor(null);
		}, 300);
	}, [clearPopTimers]);

	const keepPopoverOpen = useCallback(() => {
		if (popCloseTimer.current) window.clearTimeout(popCloseTimer.current);
		popCloseTimer.current = null;
	}, []);

	const activePunchEntries = useMemo(() => {
		if (!popoverRowId) return [];

		if (activePopoverRow?.punches && activePopoverRow.punches.length > 0) return sortPunchEntriesDesc(activePopoverRow.punches);
		if (fetchedDetails?.logs) return sortPunchEntriesDesc(fetchedDetails.logs);

		return [];
	}, [popoverRowId, activePopoverRow, fetchedDetails]);

	useEffect(() => {
		if (!popoverAnchor) return;

		let raf = 0;
		const handle = () => {
			if (!popoverAnchor) return;
			if (raf) cancelAnimationFrame(raf);

			raf = requestAnimationFrame(() => {
				const rect = popoverAnchor.getBoundingClientRect();
				const localRowCount = activePopoverRow?.punches?.length ?? 0;
				const entriesCount = Math.max(1, activePunchEntries.length || localRowCount);
				setPopoverPos(calculatePopoverPos(rect, entriesCount, { preferLeft: true }));
			});
		};

		window.addEventListener("scroll", handle, true);
		window.addEventListener("resize", handle);

		return () => {
			window.removeEventListener("scroll", handle, true);
			window.removeEventListener("resize", handle);
			if (raf) cancelAnimationFrame(raf);
		};
	}, [popoverAnchor, activePopoverRow, activePunchEntries]);

	const onSelectMonth = (monthYear: string) => {
		if (!monthYear || monthYear === activeMonth) {
			return;
		}
		setActiveMonth(monthYear);
		onMonthChange?.(monthYear);
	};

	const toggleHolidayList = () => setShowHolidayList((current) => !current);

	return {
		computedTabs, activeMonth, monthTitle, rows: stableRows, stats, showHolidayList, toggleHolidayList, onSelectMonth, popoverRowId, popoverPos, activePunchEntries,
		isLoadingDetails, openPopover, closePopover, keepPopoverOpen,
	};
};


