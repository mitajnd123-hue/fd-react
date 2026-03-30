import { useEffect, useMemo, useState } from "react";

export interface AttendanceHeaderTab {
    key: "summary" | "logs" | "attendance";
    label: "Summary" | "Logs" | "Attendance";
}

export const getAttendanceHeaderTabs = (canViewEmployeeDropdown: boolean): AttendanceHeaderTab[] => {
    return [
        { key: "summary", label: "Summary" },
        {
            key: canViewEmployeeDropdown ? "logs" : "attendance",
            label: canViewEmployeeDropdown ? "Logs" : "Attendance",
        },
    ];
};

// Function to determine the default active tab based on user permissions and selection.
export const getDefaultAttendanceHeaderTab = (
    tabs: AttendanceHeaderTab[],
    canViewEmployeeDropdown: boolean,
    hasSelectedEmployee: boolean
): AttendanceHeaderTab["key"] => {
    if (canViewEmployeeDropdown && hasSelectedEmployee) {
        return tabs.find((tab) => tab.key === "logs")?.key ?? tabs[0]?.key ?? "summary";
    }

    if (canViewEmployeeDropdown) {
        return tabs.find((tab) => tab.key === "summary")?.key ?? tabs[0]?.key ?? "summary";
    }

    return tabs.find((tab) => tab.key === "attendance")?.key ?? tabs[0]?.key ?? "summary";
};


// Hook for managing active tab state in the attendance header.
export const useAttendanceHeaderSummaryTabs = (
    canViewEmployeeDropdown: boolean,
    hasSelectedEmployee: boolean,
    onTabChange?: (tab: string) => void
) => {
    const tabs = useMemo(
        () => getAttendanceHeaderTabs(canViewEmployeeDropdown),
        [canViewEmployeeDropdown]
    );
    const defaultTab = useMemo(
        () => getDefaultAttendanceHeaderTab(tabs, canViewEmployeeDropdown, hasSelectedEmployee),
        [tabs, canViewEmployeeDropdown, hasSelectedEmployee]
    );
    const [activeTab, setActiveTab] = useState<AttendanceHeaderTab["key"]>(defaultTab);

    useEffect(() => {
        setActiveTab(defaultTab);
        onTabChange?.(defaultTab);
    }, [defaultTab, onTabChange]);

    const handleTabClick = (tabKey: AttendanceHeaderTab["key"]) => {
        setActiveTab(tabKey);
        onTabChange?.(tabKey);
    };

    return {
        tabs,
        activeTab,
        handleTabClick,
    };
};
