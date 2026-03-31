import React from "react";
import PageHeader from "../../../common/PageHeader";
import { useTranslations } from "next-intl";
import AttendanceHeaderSummary from "../common/AttendanceHeaderTabs";
import AttendanceSummaryPanel from "../common/AttendanceSummaryPanel";
import { useAttendanceTab, useAttendanceMonthSelection, useResolvedAttendanceData } from '@/hooks/attendance/me/useAttendance';
import { useAttendanceEmployeeContext } from "@/hooks/attendance/org/useEmployeeDetail";
import AttendanceLogTable from "../common/AttendanceLogTable";
import AttendanceHeaderInfo from "../common/AttendanceHeaderInfo";
import AttendanceHeaderTimeLog from "../common/AttendanceHeaderTimeLog";

const MeAttendance = () => {
    const t = useTranslations();
    const { setActiveTab } = useAttendanceTab();
    const { selectedMonth, setSelectedMonth } = useAttendanceMonthSelection();
    const { isEmployeeView, isDetailLoading, employeeAttendanceSummary,
    } = useAttendanceEmployeeContext(selectedMonth);
    const { attendanceData } = useResolvedAttendanceData({
        selectedMonth, isEmployeeView, employeeAttendanceSummary, isEmployeeDetailLoading: isDetailLoading,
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
            <AttendanceSummaryPanel data={attendanceData} />
            <AttendanceHeaderTimeLog data={attendanceData} selectedMonth={selectedMonth} />
            <AttendanceHeaderInfo />
            <AttendanceLogTable
                months={attendanceData?.months as any}
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
                summary={attendanceData}
            />
        </>
    );
}

export default MeAttendance;