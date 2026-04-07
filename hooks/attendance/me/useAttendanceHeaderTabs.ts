import { useEffect, useMemo, useState } from "react";
import type { AttendanceHeaderTab } from "./interface/attendanceHeaderTabInterface";

export const getAttendanceHeaderTabs = (canViewEmployeeDropdown: boolean): AttendanceHeaderTab[] => [
    { key: "summary", label: "Summary" },
    { key: canViewEmployeeDropdown ? "logs" : "attendance", label: canViewEmployeeDropdown ? "Logs" : "Attendance" },
];

export const getDefaultAttendanceHeaderTab = (
    tabs: AttendanceHeaderTab[],
    canViewEmployeeDropdown: boolean
): AttendanceHeaderTab["key"] => {
    const desired: AttendanceHeaderTab["key"] = canViewEmployeeDropdown ? "logs" : "attendance";
    return tabs.find((t) => t.key === desired)?.key ?? tabs[0]?.key ?? "summary";
};

export const useAttendanceHeaderSummaryTabs = (
    canViewEmployeeDropdown: boolean,
    onTabChange?: (tab: string) => void
) => {
    const tabs = useMemo(() => getAttendanceHeaderTabs(canViewEmployeeDropdown), [canViewEmployeeDropdown]);
    const defaultTab = useMemo(() => getDefaultAttendanceHeaderTab(tabs, canViewEmployeeDropdown), [tabs, canViewEmployeeDropdown]);

    const [userSelectedTab, setUserSelectedTab] = useState<AttendanceHeaderTab["key"] | null>(null);
    const activeTab: AttendanceHeaderTab["key"] = userSelectedTab ?? defaultTab;
   
    useEffect(() => {
        onTabChange?.(activeTab);
    }, [activeTab, onTabChange]);
    
    const handleTabClick = (tabKey: AttendanceHeaderTab["key"]) => {
        setUserSelectedTab(tabKey);
        onTabChange?.(tabKey);
    };
    return {
        tabs,
        activeTab,
        handleTabClick,
    };
};
