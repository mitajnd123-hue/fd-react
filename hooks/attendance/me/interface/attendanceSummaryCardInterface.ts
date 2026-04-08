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

export type RawRecord = Record<string, unknown>;

export interface SummaryMetricConfig {
    key: keyof AttendanceSummaryMetrics;
    label: string;
    icon: string;
    tone: AttendanceTone;
}
export interface AttendanceSummaryPanelProps {
    data: RawRecord | null | undefined;
}