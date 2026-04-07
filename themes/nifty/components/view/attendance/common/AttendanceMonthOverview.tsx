import React from "react";
import { useAttendanceLogTable } from '@/hooks/attendance/me/useLogTable';

type Props = {
    summary?: any;
    selectedMonth?: string | number;
    onSelectMonth?: (month: any) => void;
};

export default function AttendanceMonthOverview({ summary, selectedMonth, onSelectMonth }: Props) {
    const {
        computedTabs,
        activeMonth,
        monthTitle,
        stats,
        showHolidayList,
        toggleHolidayList,
        onSelectMonth: onSelectMonthInternal,
    } = useAttendanceLogTable({
        months: summary?.months,
        selectedMonth: selectedMonth !== undefined && selectedMonth !== null ? String(selectedMonth) : null,
        onMonthChange: onSelectMonth,
        summary
    });

    return (
        <>
            <div className="card border-0 shadow-sm overflow-hidden mb-3">
                <div className="px-3 px-md-4 py-3 border-bottom">
                    <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3">
                        <div className="attn-monthInfo">
                            <div className="fw-bold attn-monthTitle">{monthTitle}</div>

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

                        <div className="d-flex align-items-center gap-2 flex-wrap justify-content-start justify-content-md-end">
                            {computedTabs.map((monthItem: any) => (
                                <button
                                    key={monthItem.value}
                                    type="button"
                                    className={`btn btn-sm fw-bold attn-monthTabButton ${activeMonth === monthItem.value ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => onSelectMonthInternal(monthItem.value)}
                                >
                                    {monthItem.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {showHolidayList && summary?.holidays && summary.holidays.length > 0 && (
                    <div className="p-3">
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
        </>
    );
}
