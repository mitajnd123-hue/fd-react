import React, { useMemo } from 'react';
import AttendanceCard from '../../../ui-element/AttendanceCard';

interface Props {
    data: any;
}
const AttendanceSummaryPanel: React.FC<Props> = ({ data }) => {
    const summary = {
        workingDays: data?.workingDays ?? data?.working_days ?? 0,
        presentDays: data?.presentDays ?? data?.present_days ?? 0,
        absentDays: data?.absentDays ?? data?.absent_days ?? 0,
        paidLeaves: data?.paidLeaves ?? data?.paid_leave ?? 0,
        unpaidLeaves: data?.unpaidLeaves ?? data?.unpaid_leave ?? 0,
        payableDays: data?.payableDays ?? data?.payable_days ?? 0,
    };

    const fieldKeys = [
        { key: 'workingDays', label: 'Working Days', icon: 'pli-time-clock', tone: 'info', },
        { key: 'presentDays', label: 'Present Days', icon: 'pli-calendar-4', tone: 'success', },
        { key: 'absentDays', label: 'Absent Days', icon: 'pli-calendar', tone: 'danger', },
        { key: 'paidLeaves', label: 'Paid Leaves', icon: 'pli-money', tone: 'primary', },
        { key: 'unpaidLeaves', label: 'Unpaid Leaves', icon: 'pli-money-bag', tone: 'warning', },
        { key: 'payableDays', label: 'Payable Days', icon: 'pli-wallet', tone: 'secondary', },

    ] as const;
    const headerSummaryCards = useMemo(
        () => fieldKeys.map(({ key, label, icon, tone }) => ({
            key,
            title: label,
            value: summary[key],
            iconClass: `pli ${icon} fs-4 text-${tone}`,
            iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
            borderClass: `border-${tone}`,
            colClass: 'col-lg-2 col-md-4 col-sm-6',
        })),
        [summary]
    );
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
