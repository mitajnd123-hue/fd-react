export type Status =
    | "PRESENT"
    | "ABSENT"
    | "WEEK_OFF"
    | "PAID_LEAVE"
    | "UNPAID_LEAVE"
    | "HOLIDAY"
    | "LEAVE";

export type PunchEntry = {
    inTime: string;
    outTime?: string;
};

export type Row = {
    id: string;
    date: string;
    dateLabel: string;
    status: Status;
    effective?: string;
    gross?: string;
    break?: string;
    hint?: string;
    punches?: PunchEntry[];
};

export type MonthItem = {
    startDate: string;
    endDate: string;
    monthYear: string;
    month: string;
    year: string;
    monthName: string;
};

export type MonthTab = {
    value: string;
    label: string;
    title: string;
};

type AttendanceTone = "info" | "success" | "danger" | "primary" | "warning" | "secondary";
export type UnknownRecord = Record<string, unknown>;

export interface SummaryMetricConfig {
    key: keyof AttendanceSummaryMetrics;
    label: string;
    icon: string;
    tone: AttendanceTone;
}

export interface TimeMetricConfig {
    key: keyof AttendanceTimeSummary;
    label: string;
    icon: string;
    tone: AttendanceTone;
}
export interface CustomPunchFormState {
    punchType: "in" | "out";
    date: string;
    time: string;
    message: string;
    isPending: boolean;
}
export interface AttendanceSummaryMetrics {
    workingDays: number;
    presentDays: number;
    absentDays: number;
    paidLeaves: number;
    unpaidLeaves: number;
    payableDays: number;
}

export interface AttendanceTimeSummary {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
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

export interface AttendanceTimeCardViewModel {
    key: keyof AttendanceTimeSummary;
    title: string;
    value: string;
    iconClass: string;
    iconWrapClass: string;
    colClass: string;
    tone: AttendanceTone;
}

export interface AttendanceHeaderTab {
    key: "summary" | "logs" | "attendance";
    label: "Summary" | "Logs" | "Attendance";
}

export type CustomPunchPayload = {
    punchType: "in" | "out";
    date: string;
    time: string;
};

export type PopoverPos = {
    top: number;
    left: number;
};