"use client";

import { useMemo } from "react";
import { useAttendanceTimerSummary } from "@/hooks/attendance/me/useAttendanceTimerSummary";
import { mapAttendanceTimeCards } from "@/hooks/attendance/me/attendanceTimeCards";
import AttendanceCard from "../../../ui-element/AttendanceCard";

export default function AttendanceHeaderTimeLog({
    data,
    selectedMonth,
}: {
    data: any;
    selectedMonth?: string;
}) {
    const { liveSummary } = useAttendanceTimerSummary(data, selectedMonth);
    const cards = useMemo(() => mapAttendanceTimeCards(liveSummary), [liveSummary]);

    return (
        <div className="row g-3 mb-4">
            {cards.map((card) => (
                <div className={card.colClass} key={card.key}>
                    <AttendanceCard className="shadow-sm border-0 h-100">
                        <div className="card-body p-4">
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <h6 className="text-muted mb-0 fw-medium">
                                    {card.title}
                                </h6>
                                <div className={card.iconWrapClass}>
                                    <i className={card.iconClass}></i>
                                </div>
                            </div>

                            <h3 className="mb-0 fw-bold">
                                {card.value}
                            </h3>
                        </div>

                        <div className={`bg-${card.tone}`} style={{ height: 4 }} />
                    </AttendanceCard>
                </div>
            ))}
        </div>
    );
}
