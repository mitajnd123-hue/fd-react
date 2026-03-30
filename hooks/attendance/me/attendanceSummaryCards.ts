// This file contains the logic to map raw attendance summary data into a format suitable for rendering summary cards in the UI. It defines the types and mapping functions needed to transform the data into a consistent structure for display.
export type AttendanceTone = "info" | "success" | "danger" | "primary" | "warning" | "secondary";

export interface AttendanceSummaryMetrics {
    workingDays: number;
    presentDays: number;
    absentDays: number;
    paidLeaves: number;
    unpaidLeaves: number;
    payableDays: number;
}

export interface AttendanceSummaryCardViewModel {
    key: keyof AttendanceSummaryMetrics;
    title: string;
    value: number;
    iconClass: string;
    iconWrapClass: string;
    borderClass: string;
    colClass: string;
}


type UnknownRecord = Record<string, unknown>;

interface SummaryMetricConfig {
    key: keyof AttendanceSummaryMetrics;
    label: string;
    icon: string;
    tone: AttendanceTone;
}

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

export const mapAttendanceSummaryMetrics = (data: unknown): AttendanceSummaryMetrics => {
    const source = (data ?? {}) as UnknownRecord;

    return {
        workingDays: getNumber(source.workingDays ?? source.working_days),
        presentDays: getNumber(source.presentDays ?? source.present_days),
        absentDays: getNumber(source.absentDays ?? source.absent_days),
        paidLeaves: getNumber(source.paidLeaves ?? source.paid_leave),
        unpaidLeaves: getNumber(source.unpaidLeaves ?? source.unpaid_leave),
        payableDays: getNumber(source.payableDays ?? source.payable_days),
    };
};

export const mapAttendanceSummaryCards = (data: unknown): AttendanceSummaryCardViewModel[] => {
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
