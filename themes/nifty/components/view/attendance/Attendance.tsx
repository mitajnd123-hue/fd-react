import React, { useState } from 'react'
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import AttendanceSummaryPanel from './common/AttendanceSummaryPanel';
import { useAttendance } from '@/hooks/useAttendance';

import { useTranslations } from 'next-intl';
import AttendanceLogTable from './common/AttendanceLogTable';
import UserDetail from './org/UserDetail';
import AttendanceHeaderSummary from './common/AttendanceHeaderSummary';
import AttendanceHeaderTimeLog from './common/AttendanceHeaderTimeLog';
import AttendanceHeaderInfo from './common/AttendanceHeaderInfo';
import { useAttendanceOrg, useEmployeeDetail } from '@/hooks/useAttendanceOrg';
import { useAttendanceEmployeeStore } from '@/stores/useAttendanceEmployeeStore';

const Attendance = () => {

    const t = useTranslations();

    const [activeTab, setActiveTab] = useState('attendance');
    const [activeUserTab, setActiveUserTab] = useState('attendance');
    const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined);

    // Read selected employee from the shared navbar store — no local state needed
    const selectedEmployee = useAttendanceEmployeeStore((s) => s.selectedEmployee);
    const { data: orgData } = useAttendanceOrg();
    const canViewEmployeeDropdown = orgData?.canViewDropdown ?? false;
    const isEmployeeView = canViewEmployeeDropdown && !!selectedEmployee;

    const { data } = useAttendance(selectedMonth, !isEmployeeView);

    // Fires only when an employee is selected (enabled: !!id inside the hook)
    const {
        data: employeeDetail,
        isLoading: isDetailLoading,
        error: detailError,
    } = useEmployeeDetail(selectedEmployee?.id ?? null, selectedMonth);

    const employeeAttendanceSummary = (employeeDetail?.attendanceSummary as Record<string, unknown> | undefined) ?? undefined;
    const attendanceData = isEmployeeView
        ? (isDetailLoading ? undefined : employeeAttendanceSummary)
        : data;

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