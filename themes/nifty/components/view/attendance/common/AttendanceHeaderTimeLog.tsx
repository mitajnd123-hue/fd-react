"use client";

import { useMemo } from "react";
import { useAttendanceTimerSummary } from "@/hooks/attendance/me/useAttendanceTimerSummary";
import { mapAttendanceHeaderCards } from "@/hooks/attendance/me/useAttendanceTimeCards";
import AttendanceCard from "../../../ui-element/AttendanceCard";

export default function AttendanceHeaderTimeLog({
    data,
    selectedMonth,
}: {
    data: any;
    selectedMonth?: string;
}) {
    const { liveSummary } = useAttendanceTimerSummary(data, selectedMonth);
    const headerCards = useMemo(() => mapAttendanceHeaderCards(liveSummary), [liveSummary]);

    return (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-5 g-3 mb-4">
            {headerCards.map((card) => (
                <div className="col" key={card.key}>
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
