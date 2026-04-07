import type { AttendanceTone } from "./attendanceSummaryCardInterface";

export type { AttendanceTone };

export interface AttendanceTimeSummary {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
}

export interface AttendanceTimeCardViewModel {
    key: string;
    title: string;
    value: string;
    iconClass: string;
    iconWrapClass: string;
    colClass: string;
    tone: AttendanceTone;
}

export interface TimeMetricConfig {
    key: keyof AttendanceTimeSummary | "todayDate";
    label: string;
    icon: string;
    tone: AttendanceTone;
}

export type TimeSummary = {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
};
