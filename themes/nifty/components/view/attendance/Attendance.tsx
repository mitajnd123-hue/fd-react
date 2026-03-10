import React, { useState, useEffect } from 'react'
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import AttendanceSummaryPanel from './common/AttendanceSummaryPanel';
import { useAttendance } from '@/hooks/useAttendance';

import { useTranslations } from 'next-intl';
import AttendanceLogTable from './common/AttendanceLogTable';
import UserDetail from './org/UserDetail';
import AttendanceHeaderSummary from './common/AttendanceHeaderSummary';
import { useCurrentUser } from '@/stores/useUserStore';
import AttendanceHeaderTimeLog from './common/AttendanceHeaderTimeLog';
import AttendanceHeaderInfo from './common/AttendanceHeaderInfo';

const Attendance = () => {

    const t = useTranslations();
    const user = useCurrentUser();

    // Show UserDetail only for user with username '0002'
    const showUserDetail = user?.username === '0002';
    const [activeTab, setActiveTab] = useState('attendance');
    const [activeUserTab, setActiveUserTab] = useState('attendance');
    const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined);

    const { data, isLoading, error } = useAttendance(selectedMonth);

    return (
        <>
            <PageHeader
                title={t('followBack.me.attendance')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.attendance'), active: true }
                ]}
            />
            {showUserDetail && <UserDetail activeTab={activeUserTab} onTabChange={setActiveUserTab} />}
            <AttendanceHeaderSummary onTabChange={setActiveTab} />
            <AttendanceSummaryPanel data={data} />
            <AttendanceHeaderTimeLog data={data} selectedMonth={selectedMonth} />
            <AttendanceHeaderInfo />
            <AttendanceLogTable months={data?.months} selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} summary={data} />
        </>
    )
}

export default Attendance