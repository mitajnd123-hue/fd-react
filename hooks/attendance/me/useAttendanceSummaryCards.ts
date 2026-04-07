import {
    AttendanceSummaryCardViewModel,
    AttendanceSummaryMetrics,
    RawRecord,
    SummaryMetricConfig,
} from "./interface/attendanceSummaryCardInterface";

const SUMMARY_FIELD_KEYS: ReadonlyArray<SummaryMetricConfig> = [
    { key: "workingDays", label: "Working Days", icon: "pli-time-clock", tone: "info" },
    { key: "presentDays", label: "Present Days", icon: "pli-calendar-4", tone: "success" },
    { key: "absentDays", label: "Absent Days", icon: "pli-calendar", tone: "danger" },
    { key: "paidLeaves", label: "Paid Leaves", icon: "pli-money", tone: "primary" },
    { key: "unpaidLeaves", label: "Unpaid Leaves", icon: "pli-money-bag", tone: "warning" },
    { key: "payableDays", label: "Payable Days", icon: "pli-wallet", tone: "secondary" },
];

const getNumber = (value: unknown): number => {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
};

export const mapAttendanceSummaryMetrics = (data: RawRecord | null | undefined): AttendanceSummaryMetrics => {
    const source = (data ?? {}) as RawRecord;

    return {
        workingDays: getNumber(source.workingDays ?? source.working_days ?? 0),
        presentDays: getNumber(source.presentDays ?? source.present_days ?? 0),
        absentDays: getNumber(source.absentDays ?? source.absent_days ?? 0),
        paidLeaves: getNumber(source.paidLeaves ?? source.paid_leave ?? 0),
        unpaidLeaves: getNumber(source.unpaidLeaves ?? source.unpaid_leave ?? 0),
        payableDays: getNumber(source.payableDays ?? source.payable_days ?? 0),
    };
};

export const mapAttendanceSummaryCards = (data: RawRecord | null | undefined): AttendanceSummaryCardViewModel[] => {
    const summary = mapAttendanceSummaryMetrics(data);

    return SUMMARY_FIELD_KEYS.map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: summary[key],
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        borderClass: `border-${tone}`,
        colClass: "col-lg-2 col-md-4 col-sm-6",
    }));
};
