export interface AttendanceHeaderTab {
    key: "summary" | "logs" | "attendance";
    label: "Summary" | "Logs" | "Attendance";
}

export interface AttendanceHeaderSummaryProps {
    onTabChange?: (tab: AttendanceHeaderTab["key"]) => void;
}