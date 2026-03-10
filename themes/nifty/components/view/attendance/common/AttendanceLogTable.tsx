"use client";

import React from "react";
import AttendanceLogModal from "./AttendanceLogModal";
import { hasLogsForRow, rowStyle, statusMeta, useAttendanceLogTable, type Row } from "@/hooks/useAttendance";
import Link from "next/link";

type Props = {
    months?: Array<{
        startDate: string;
        endDate: string;
        monthYear: string;
        month: string;
        year: string;
        monthName: string;
    }>;
    selectedMonth?: string | null;
    onMonthChange?: (monthYear: string) => void;
    summary?: any;
};

const AttendanceLogTable: React.FC<Props> = ({ months, selectedMonth, onMonthChange, summary }) => {
    const {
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
    } = useAttendanceLogTable({ months, selectedMonth, onMonthChange, summary });

    return (
        <>
            <div className="card border-0 shadow-sm overflow-hidden">
                <div className="px-3 px-md-4 py-3 bg-primary text-white">
                    <div className="d-flex flex-column flex-sm-row align-items-start justify-content-between gap-3">
                        <div>
                            <div className="fw-bold attn-timelineTitle">
                                Attendance Timeline
                            </div>
                            <div className="small opacity-75 d-none d-md-block">Hover Logs icon to view punch in/out times</div>
                        </div>
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                            <Link href="/attendance/custom-punch-in-out" className="btn btn-light">Go to Custom Punch In/Out</Link>
                        </div>
                    </div>
                </div>

                <div className="px-3 px-md-4 py-3 border-bottom">
                    <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3">
                        <div className="attn-monthInfo">
                            <div className="fw-bold attn-monthTitle">
                                {monthTitle}
                            </div>

                            <div className="d-flex flex-wrap gap-2 mt-2">
                                <span className="badge rounded-pill bg-success text-white attn-summaryBadge">
                                    Present: {stats.present}
                                </span>
                                <span className="badge rounded-pill bg-danger text-white attn-summaryBadge">
                                    Absent: {stats.absent}
                                </span>
                                <span className="badge rounded-pill bg-dark text-white attn-summaryBadge">
                                    Leave: {stats.leave}
                                </span>
                                <button
                                    type="button"
                                    className="badge rounded-pill bg-warning text-dark attn-holidayButton"
                                    onClick={toggleHolidayList}
                                >
                                    Holiday: {stats.holiday}
                                </button>
                            </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2 justify-content-start justify-content-md-end">
                            {computedTabs.map((monthItem) => (
                                <button
                                    key={monthItem.value}
                                    type="button"
                                    className={`btn btn-sm fw-bold attn-monthTabButton ${activeMonth === monthItem.value ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => onSelectMonth(monthItem.value)}
                                >
                                    {monthItem.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {showHolidayList && summary?.holidays && summary.holidays.length > 0 && (
                        <div className="mt-3">
                            <div className="card shadow-sm p-3">
                                <div className="fw-bold mb-2">Holidays</div>
                                <ul className="mb-0">
                                    {summary.holidays.map((holidayItem: any) => (
                                        <li key={holidayItem.date}>{holidayItem.label}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-2 p-md-3">
                    <div className="d-flex flex-column gap-2">
                        {rows.length === 0 ? (
                            <div className="d-flex align-items-center justify-content-center py-3">
                                <div className="text-muted fw-bold attn-emptyStateText">
                                    No attendance logs found for this month.
                                </div>
                            </div>
                        ) : rows.map((row: Row) => {
                            const meta = statusMeta(row.status);
                            const showLogs = hasLogsForRow(row);
                            const hintValue = row.hint ? String(row.hint).toUpperCase() : "";
                            const isFullDayOrHalfPaid =
                                !!row.hint &&
                                (hintValue === "FULL DAY" || (hintValue.includes("HALF") && hintValue.includes("PAID")));
                            const hintClassName = isFullDayOrHalfPaid
                                ? "attn-hintFullDay"
                                : row.status === "ABSENT"
                                    ? "attn-hintAbsent"
                                    : row.status === "HOLIDAY"
                                        ? "attn-hintHoliday"
                                        : row.status === "PAID_LEAVE"
                                            ? "attn-hintPaidLeave"
                                            : "attn-hintDefault";

                            return (
                                <div
                                    key={row.id}
                                    style={rowStyle(row.status)}
                                    onMouseEnter={(event) => {
                                        (event.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
                                    }}
                                    onMouseLeave={(event) => {
                                        (event.currentTarget as HTMLDivElement).style.transform = "none";
                                    }}
                                >
                                    <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2">
                                        <div className="d-flex align-items-start gap-2 w-100">
                                            <span className={`rounded-circle ${meta.dot} mt-1 attn-statusDot`} />

                                            <div className="d-flex align-items-center grow attn-rowContent">
                                                <div className="fw-bold attn-dateLabel">
                                                    {row.dateLabel}
                                                </div>

                                                <span
                                                    className={`badge rounded-pill ${meta.badge} attn-statusBadge`}
                                                >
                                                    {meta.label}
                                                </span>

                                                <div className="d-flex align-items-center flex-wrap attn-metricsGroup">
                                                    {row.effective && row.effective !== "-" && (
                                                        <span
                                                            className="badge rounded-pill text-white attn-metricBadge attn-effectiveBadge"
                                                        >
                                                            <i className="pli-time-clock me-1" />
                                                            Effective: {row.effective}
                                                        </span>
                                                    )}

                                                    {row.gross && row.gross !== "-" && (
                                                        <span
                                                            className="badge rounded-pill text-white attn-metricBadge attn-grossBadge"
                                                        >
                                                            <i className="pli-time-clock me-1" />
                                                            Gross: {row.gross}
                                                        </span>
                                                    )}

                                                    {row.break && row.break !== "-" && (
                                                        <span
                                                            className="badge rounded-pill bg-warning text-dark attn-metricBadge"
                                                        >
                                                            <i className="pli-time-clock me-1" />
                                                            Break: {row.break}
                                                        </span>
                                                    )}

                                                    {row.hint && row.hint.toUpperCase() !== meta.label.toUpperCase() ? (
                                                        <span
                                                            className={`badge rounded-pill attn-hintBadge ${hintClassName}`}
                                                        >
                                                            {row.hint}
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>

                                        {showLogs && (
                                            <button
                                                className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1 ms-auto attn-viewLogsButton"
                                                title="View Logs"
                                                type="button"
                                                onMouseEnter={(event) => openPopover(row, event.currentTarget)}
                                                onMouseLeave={closePopover}
                                                onFocus={(event) => openPopover(row, event.currentTarget)}
                                                onBlur={closePopover}
                                            >
                                                <i className="pli-eye" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <AttendanceLogModal
                isOpen={!!popoverRowId && !!popoverPos}
                pos={popoverPos}
                entries={activePunchEntries}
                isLoading={isLoadingDetails}
                onClose={closePopover}
                keepOpen={keepPopoverOpen}
            />
        </>
    );
};

export default AttendanceLogTable;
