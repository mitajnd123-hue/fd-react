import type {
    AttendanceTimeSummary,
    AttendanceTimeCardViewModel,
    TimeMetricConfig,
} from "./interface/attendanceTimeInterface";

const TIMELOG_FIELD_KEYS: ReadonlyArray<TimeMetricConfig> = [
    { key: "todayDate", label: "Today's Date", icon: "pli-calendar-2", tone: "primary" },
    { key: "grossHours", label: "Gross Hours", icon: "pli-timer", tone: "success" },
    { key: "effectiveHours", label: "Effective Hours", icon: "pli-clock", tone: "info" },
    { key: "breakHours", label: "Break Hours", icon: "pli-pause", tone: "warning" },
    { key: "remainingHours", label: "Remaining Hours", icon: "pli-receipt-4", tone: "secondary" },

];

const getCardValue = (
    key: TimeMetricConfig["key"],
    summary: AttendanceTimeSummary,
    currentDate: Date
): string => (key === "todayDate" ? formatTodayDateLabel(currentDate) : summary[key]);

export const mapAttendanceTimeCards = (summary: AttendanceTimeSummary): AttendanceTimeCardViewModel[] => {
    return TIMELOG_FIELD_KEYS.filter(({ key }) => key !== "todayDate").map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: getCardValue(key, summary, new Date()),
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        colClass: "col-lg-3 col-md-6",
        tone,
    }));
};

export const formatTodayDateLabel = (date: Date = new Date()): string =>
    new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);

export const mapAttendanceHeaderCards = (
    summary: AttendanceTimeSummary,
    currentDate: Date = new Date()
): AttendanceTimeCardViewModel[] => {
    return TIMELOG_FIELD_KEYS.map(({ key, label, icon, tone }) => ({
        key,
        title: label,
        value: getCardValue(key, summary, currentDate),
        iconClass: `pli ${icon} fs-4 text-${tone}`,
        iconWrapClass: `p-2 rounded-2 bg-${tone} bg-opacity-10`,
        colClass: "col-lg-3 col-md-6",
        tone,
    }));
};
