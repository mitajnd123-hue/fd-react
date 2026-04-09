import { useEffect, useMemo, useState } from "react";
import type { AttendanceHeaderTab } from "./interface/attendanceHeaderTabInterface";

export const getAttendanceHeaderTabs = (canViewEmployeeDropdown: boolean): AttendanceHeaderTab[] => [
    { key: "summary", label: "Summary" },
    {
        key: canViewEmployeeDropdown ? "logs" : "attendance",
        label: canViewEmployeeDropdown ? "Logs" : "Attendance",
    },
];

export const getDefaultAttendanceHeaderTab = (
    canViewEmployeeDropdown: boolean
): AttendanceHeaderTab["key"] => {
    return canViewEmployeeDropdown ? "logs" : "attendance";
};

export const useAttendanceHeaderSummaryTabs = (
    canViewEmployeeDropdown: boolean,
    onTabChange?: (tab: AttendanceHeaderTab["key"]) => void
) => {
    const tabs = useMemo(
        () => getAttendanceHeaderTabs(canViewEmployeeDropdown),
        [canViewEmployeeDropdown]
    );

    const defaultTab = getDefaultAttendanceHeaderTab(canViewEmployeeDropdown);
    const [activeTab, setActiveTab] = useState<AttendanceHeaderTab["key"]>(defaultTab);
    // sync default tab change
    useEffect(() => {
        setActiveTab(defaultTab);
    }, [defaultTab]);

    // single place to trigger callback
    useEffect(() => {
        onTabChange?.(activeTab);
    }, [activeTab, onTabChange]);

    const handleTabClick = (tabKey: AttendanceHeaderTab["key"]) => {
        setActiveTab(tabKey);
    };

    return {
        tabs,
        activeTab,
        handleTabClick,
    };
};