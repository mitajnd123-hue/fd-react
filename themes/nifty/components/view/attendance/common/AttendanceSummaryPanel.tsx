import React, { useMemo } from 'react';
import { mapAttendanceSummaryCards } from '@/hooks/attendance/me/useAttendanceSummaryCards';
import type { AttendanceSummaryPanelProps, RawRecord } from '@/hooks/attendance/me/interface/attendanceSummaryCardInterface';
import AttendanceCard from '../../../ui-element/AttendanceCard';

const AttendanceSummaryPanel: React.FC<AttendanceSummaryPanelProps> = ({ data }) => {
    const headerSummaryCards = useMemo(() => mapAttendanceSummaryCards(data as RawRecord | null | undefined), [data]);
    return (
        <>
            <div className="row g-3 mb-4">
                {headerSummaryCards.map(card => (
                    <div key={card.key} className={card.colClass}>
                        <AttendanceCard className={`shadow-sm ${card.borderClass} h-100`}>
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center justify-content-between">
                                    <div>
                                        <h6 className="text-muted mb-2 fw-medium">{card.title}</h6>
                                        <h2 className="mb-0 fw-bold">{card.value}</h2>
                                    </div>
                                    <div className={card.iconWrapClass}>
                                        <i className={card.iconClass}></i>
                                    </div>
                                </div>
                            </div>
                        </AttendanceCard>
                    </div>
                ))}
            </div>
        </>
    );
};

export default AttendanceSummaryPanel;
