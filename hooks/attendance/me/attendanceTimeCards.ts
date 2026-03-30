
// This file contains the logic to map raw attendance time summary data into a format suitable for rendering time log cards in the UI. It defines the types and mapping functions needed to transform the data into a consistent structure for display.
export type AttendanceTone = "info" | "success" | "danger" | "primary" | "warning" | "secondary";

export interface AttendanceTimeSummary {
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    remainingHours: string;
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

interface TimeMetricConfig {
    key: keyof AttendanceTimeSummary;
    label: string;
    icon: string;
    tone: AttendanceTone;
}

const TIMELOG_FIELD_KEYS: ReadonlyArray<TimeMetricConfig> = [
    { key: "grossHours", label: "Gross Hours", icon: "pli-timer", tone: "success" },
    { key: "effectiveHours", label: "Effective Hours", icon: "pli-clock", tone: "info" },
    { key: "breakHours", label: "Break Hours", icon: "pli-pause", tone: "warning" },
    { key: "remainingHours", label: "Remaining Hours", icon: "pli-receipt-4", tone: "secondary" },
];

export const mapAttendanceTimeCards = (summary: AttendanceTimeSummary): AttendanceTimeCardViewModel[] => {
    return TIMELOG_FIELD_KEYS.map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: summary[key],
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        colClass: "col-lg-3 col-md-6",
        tone,
    }));
};
