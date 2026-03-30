import React from 'react'
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import AttendanceSummaryPanel from './common/AttendanceSummaryPanel';
import { useAttendanceTab, useAttendanceMonthSelection, useResolvedAttendanceData } from '@/hooks/attendance/me/useAttendance';

import { useTranslations } from 'next-intl';
import AttendanceLogTable from './common/AttendanceLogTable';
import UserDetail from './org/UserDetail';
import AttendanceHeaderSummary from './common/AttendanceHeaderSummary';
import AttendanceHeaderTimeLog from './common/AttendanceHeaderTimeLog';
import AttendanceHeaderInfo from './common/AttendanceHeaderInfo';
import { useAttendanceEmployeeContext } from '@/hooks/attendance/org/useEmployeeDetail';

const Attendance = () => {

    const t = useTranslations();

    const { setActiveTab, activeUserTab, setActiveUserTab } = useAttendanceTab();
    const { selectedMonth, setSelectedMonth } = useAttendanceMonthSelection();
    const { selectedEmployee, canViewEmployeeDropdown, isEmployeeView, employeeDetail, isDetailLoading, detailError, employeeAttendanceSummary,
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

            {/* Employee detail card — visible only after selection via navbar Search Employee */}
            {canViewEmployeeDropdown && selectedEmployee && (
                <UserDetail
                    activeTab={activeUserTab}
                    onTabChange={setActiveUserTab}
                    employeeDetail={employeeDetail}
                    employeeName={selectedEmployee.name}
                    employeeId={selectedEmployee.id}
                    isLoading={isDetailLoading}
                    error={detailError}
                />
            )}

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
    )
}

export default Attendance