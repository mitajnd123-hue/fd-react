"use client";
import React, { useEffect, useState } from "react";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";
import { usePathname } from "next/navigation";
import PageHeader from "../../../common/PageHeader";
import { useTranslations } from "next-intl";
import AttendanceHeaderSummary from "../common/AttendanceHeaderTabs";
import AttendanceSummaryPanel from "../common/AttendanceSummaryPanel";
import { useAttendanceTab, useAttendanceMonthSelection, useResolvedAttendanceData } from '@/hooks/attendance/me/useAttendance';
import { useAttendanceEmployeeContext } from "@/hooks/attendance/org/useEmployeeDetail";
import AttendanceLogTable from "../common/AttendanceLogTable";
import AttendanceHeaderInfo from "../common/AttendanceHeaderInfo";
import AttendanceHeaderTimeLog from "../common/AttendanceHeaderTimeLog";
import AttendanceMonthOverview from "../common/AttendanceMonthOverview";
import { useDynamicStylesheet } from "@/hooks/useDynamicStylesheet";

const ATTENDANCE_STYLESHEET_PATH = "/nifty/assets/css/attendance/attendance.css";

const MeAttendance = () => {
    const [activeTab, setActiveTab] = useState<"summary" | "logs" | "attendance">("attendance");

    const { initializeSelectedEmployee, clearSelectedEmployee } = useAttendanceEmployeeStore();
    const pathname = usePathname();

    useDynamicStylesheet(ATTENDANCE_STYLESHEET_PATH);

    // On mount, initialize from localStorage. On route change away from attendance, clear selection.
    useEffect(() => {
        initializeSelectedEmployee();
        return () => {
            if (!pathname.includes("attendance")) {
                clearSelectedEmployee();
            }
        };
    }, [pathname]);
    const t = useTranslations();
    const { selectedMonth, setSelectedMonth } = useAttendanceMonthSelection();
    const { isEmployeeView, isDetailLoading, employeeAttendanceSummary,
    } = useAttendanceEmployeeContext(selectedMonth);
    const { attendanceData } = useResolvedAttendanceData({
        selectedMonth, isEmployeeView, employeeAttendanceSummary,
    });
    return (
        <>
            <PageHeader
                title={t('followBack.me.attendance')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.attendance'), active: true }
                ]}
            />
            <AttendanceHeaderSummary onTabChange={setActiveTab} />
            <AttendanceMonthOverview
                summary={attendanceData}
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
            />
            <AttendanceSummaryPanel data={attendanceData} />
            <AttendanceHeaderTimeLog data={attendanceData} selectedMonth={selectedMonth} />
            <AttendanceHeaderInfo />
            <AttendanceLogTable
                months={attendanceData?.months || []}
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
                summary={attendanceData}
            />
        </>
    );
}

export default MeAttendance;