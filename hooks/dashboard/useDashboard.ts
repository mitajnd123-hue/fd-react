import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import { fetchWithAuthGuard } from "@/utils/httpClient";
import { ASSET_BASE } from "@/themes/nifty/utils/assets";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { DashboardAttendanceCardConfig, DashboardStats, DashboardSummaryCardConfig,LiveAttendanceState } from "./interface/dashboardInterface";


const DEFAULT_GROSS_HOURS = "00:00:00";
const DEFAULT_REMAINING_HOURS = "08:30:00";
const DEFAULT_STATUS = "Not Punched";
const PUNCHED_IN_STATUS = "Punched In";
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const REQUIRED_WORK_HOURS = 8;
const REQUIRED_WORK_MINUTES = 30;
const REQUIRED_WORK_SECONDS = (REQUIRED_WORK_HOURS * SECONDS_PER_HOUR) + (REQUIRED_WORK_MINUTES * SECONDS_PER_MINUTE);
const LIVE_UPDATE_INTERVAL_MS = 1000;

// const t = useTranslations(); // Remove this - hooks can't be called at module level

// card call.. - Move these inside the hook
// const summaryCardConfigs: DashboardSummaryCardConfig[] = [
//     {
//         id: 'totalEmployees',
//         title: t('dashboard.totalEmployees'),
//         valueKey: 'totalEmployees',
//         cardClass: 'summaryCardOrange',
//         bubbleClass: 'summaryBubbleOrange',
//         iconClass: 'pli-conference fs-2 text-warning',
//         iconWrapperClass: 'summaryIconOrange',
//     },
//     {
//         id: 'maleEmployees',
//         title: 'Male Employees',
//         valueKey: 'maleEmployees',
//         cardClass: 'summaryCardBlue',
//         bubbleClass: 'summaryBubbleBlue',
//         iconClass: 'pli-male fs-2 text-info',
//         iconWrapperClass: 'summaryIconBlue',
//     },
//     {
//         id: 'femaleEmployees',
//         title: 'Female Employees',
//         valueKey: 'femaleEmployees',
//         cardClass: 'summaryCardPink',
//         bubbleClass: 'summaryBubblePink',
//         iconClass: 'pli-female fs-2 text-danger',
//         iconWrapperClass: 'summaryIconPink',
//     },
// ];

// // card call..
// const attendanceCardConfigs: DashboardAttendanceCardConfig[] = [
//     {
//         id: 'grossHours',
//         title: 'Gross Hours',
//         valueKey: 'grossHours',
//         cardClass: 'attendanceCardGreen',
//         iconClass: 'pli-timer fs-5 text-success',
//         iconWrapperClass: 'attendanceIconGreen',
//         footerClass: 'attendanceFooterGreen',
//     },
//     {
//         id: 'breakHours',
//         title: 'Break Hours',
//         valueKey: 'breakHours',
//         cardClass: 'attendanceCardAmber',
//         iconClass: 'pli-pause fs-5 text-warning',
//         iconWrapperClass: 'attendanceIconAmber',
//         footerClass: 'attendanceFooterAmber',
//     },
//     {
//         id: 'effectiveHours',
//         title: 'Estimated Hours',
//         valueKey: 'effectiveHours',
//         cardClass: 'attendanceCardBlue',
//         iconClass: 'pli-clock fs-5 text-info',
//         iconWrapperClass: 'attendanceIconBlue',
//         footerClass: 'attendanceFooterBlue',
//     },
//     {
//         id: 'estimatedTimeLeft',
//         title: 'Estimated Time Left',
//         valueKey: 'estimatedTimeLeft',
//         cardClass: 'attendanceCardIndigo',
//         iconClass: 'pli-receipt-4 fs-5 text-secondary',
//         iconWrapperClass: 'attendanceIconIndigo',
//         footerClass: 'attendanceFooterIndigo',
//     },
// ];

const timeToSeconds = (timeStr: string): number => {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0], 10) || 0;
    const minutes = parseInt(parts[1], 10) || 0;
    const seconds = parseInt(parts[2], 10) || 0;
    return hours * SECONDS_PER_HOUR + minutes * SECONDS_PER_MINUTE + seconds;
};

// Helper to convert seconds to HH:MM:SS
const secondsToTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const secondsToMeridianTime = (totalSeconds: number): string => {
    const normalizedSeconds = ((totalSeconds % 86400) + 86400) % 86400;
    const hours24 = Math.floor(normalizedSeconds / 3600);
    const minutes = Math.floor((normalizedSeconds % 3600) / 60);
    const secs = normalizedSeconds % 60;
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;

    return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')} ${period}`;
};

export const PROFILE_FALLBACK_IMAGE = `${ASSET_BASE}/img/no-user-male.png`;
export const PROFILE_FALLBACK_IMAGE_FEMALE = `${ASSET_BASE}/img/no-user-female.jpg`;

export const getFallbackImage = (empGender?: number | string): string => {
    if (typeof empGender === 'number') return empGender === 2 ? PROFILE_FALLBACK_IMAGE_FEMALE : PROFILE_FALLBACK_IMAGE;
    const g = (empGender || '');
    return g === 'Female' ? PROFILE_FALLBACK_IMAGE_FEMALE : PROFILE_FALLBACK_IMAGE;
};

const resolveProfilePicture = (profilePicture?: string, empGender?: number | string): string => {
    const backendUrl = (process.env.BACKEND_URL || "").replace(/\/$/, "");
    const fallback = getFallbackImage(empGender);
    if (!profilePicture) return fallback;
    if (/^(data:|https?:\/\/)/i.test(profilePicture)) return profilePicture;
    if (profilePicture.startsWith("/")) return backendUrl ? `${backendUrl}${profilePicture}` : profilePicture;
    return profilePicture;
};

const mapWithProfilePicture = (arr: any[]): any[] =>
    arr.map((p) => ({
        ...p,
        profile_picture: resolveProfilePicture(p.profile_picture, p.gender),
        fallback_picture: getFallbackImage(p.gender),
    }));

// This hook fetches dashboard data and formats everything
export const useDashboard = () => {
    const t = useTranslations();
    
    // card call..
    const summaryCardConfigs: DashboardSummaryCardConfig[] = [
        {
            id: 'totalEmployees',
            title: t('dashboard.totalEmployees'),
            valueKey: 'totalEmployees',
            cardClass: 'summaryCardOrange',
            bubbleClass: 'summaryBubbleOrange',
            iconClass: 'pli-conference fs-2 text-warning',
            iconWrapperClass: 'summaryIconOrange',
        },
        {
            id: 'maleEmployees',
            title: t('dashboard.maleEmployees'),
            valueKey: 'maleEmployees',
            cardClass: 'summaryCardBlue',
            bubbleClass: 'summaryBubbleBlue',
            iconClass: 'pli-male fs-2 text-info',
            iconWrapperClass: 'summaryIconBlue',
        },
        {
            id: 'femaleEmployees',
            title: t('dashboard.femaleEmployees'),
            valueKey: 'femaleEmployees',
            cardClass: 'summaryCardPink',
            bubbleClass: 'summaryBubblePink',
            iconClass: 'pli-female fs-2 text-danger',
            iconWrapperClass: 'summaryIconPink',
        },
    ];

    // card call..
    const attendanceCardConfigs: DashboardAttendanceCardConfig[] = [
        {
            id: 'grossHours',
            title: t('dashboard.grossHours'),
            valueKey: 'grossHours',
            cardClass: 'attendanceCardGreen',
            iconClass: 'pli-timer fs-5 text-success',
            iconWrapperClass: 'attendanceIconGreen',
            footerClass: 'attendanceFooterGreen',
        },
        {
            id: 'breakHours',
            title: t('dashboard.breakHours'),
            valueKey: 'breakHours',
            cardClass: 'attendanceCardAmber',
            iconClass: 'pli-pause fs-5 text-warning',
            iconWrapperClass: 'attendanceIconAmber',
            footerClass: 'attendanceFooterAmber',
        },
        {
            id: 'effectiveHours',
            title: t('dashboard.effectiveHours'),
            valueKey: 'effectiveHours',
            cardClass: 'attendanceCardBlue',
            iconClass: 'pli-clock fs-5 text-info',
            iconWrapperClass: 'attendanceIconBlue',
            footerClass: 'attendanceFooterBlue',
        },
        {
            id: 'estimatedTimeLeft',
            title: t('dashboard.estimatedTimeLeft'),
            valueKey: 'estimatedTimeLeft',
            cardClass: 'attendanceCardIndigo',
            iconClass: 'pli-receipt-4 fs-5 text-secondary',
            iconWrapperClass: 'attendanceIconIndigo',
            footerClass: 'attendanceFooterIndigo',
        },
    ];
    const [liveAttendance, setLiveAttendance] = useState<LiveAttendanceState>({
        grossHours: DEFAULT_GROSS_HOURS,
        effectiveHours: DEFAULT_GROSS_HOURS,
        remainingHours: DEFAULT_REMAINING_HOURS,
    });
    const [currentTimestamp, setCurrentTimestamp] = useState('');

    const [isExpandedBirthdays, setIsExpandedBirthdays] = useState(true);
    const [isExpandedNewJoinees, setIsExpandedNewJoinees] = useState(true);
    const [isExpandedAnniversaries, setIsExpandedAnniversaries] = useState(true);

    const query = useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            try {
                const token = getAccessToken() || '';
                const res = await fetchWithAuthGuard(API_ENDPOINTS.DASHBOARD.HOME, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const json = await res.json();
                return json.data;
            } catch (error) {
                throw error;
            }
        },
        staleTime: 1000 * 60 * 5,
        retry: 0,
    });

    const dashboardData = useMemo(() => decryptIfEnabled(query.data), [query.data]);
    const daySummary = dashboardData?.daySummary || {};

    // call in use effect of updating attendance record
    const getLiveAttendanceState = (punchInTime: string, breakHours: string): LiveAttendanceState => {
        const punchInSeconds = timeToSeconds(punchInTime);
        const now = new Date();
        const currentSeconds = now.getHours() * SECONDS_PER_HOUR + now.getMinutes() * SECONDS_PER_MINUTE + now.getSeconds();
        const elapsedSeconds = currentSeconds - punchInSeconds;

        if (elapsedSeconds < 0) {
            return {
                grossHours: DEFAULT_GROSS_HOURS,
                effectiveHours: DEFAULT_GROSS_HOURS,
                remainingHours: DEFAULT_REMAINING_HOURS,
            };
        }

        const grossSeconds = elapsedSeconds;
        const breakSecondsValue = timeToSeconds(breakHours || DEFAULT_GROSS_HOURS);
        const effectiveSeconds = Math.max(0, grossSeconds - breakSecondsValue);
        const remainingSeconds = Math.max(0, REQUIRED_WORK_SECONDS - effectiveSeconds);

        return {
            grossHours: secondsToTime(grossSeconds),
            effectiveHours: secondsToTime(effectiveSeconds),
            remainingHours: secondsToTime(remainingSeconds),
        };
    };

    // Handle live attendance updates
    useEffect(() => {
        if (!dashboardData?.punchInTime) {
            setLiveAttendance({
                grossHours: DEFAULT_GROSS_HOURS,
                effectiveHours: DEFAULT_GROSS_HOURS,
                remainingHours: DEFAULT_REMAINING_HOURS,
            });
            return;
        }
        const updateLiveAttendance = () => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
                return;
            }

            const next = getLiveAttendanceState(
                dashboardData.punchInTime,
                daySummary?.break_hours || DEFAULT_GROSS_HOURS,
            );

            setLiveAttendance((prev) => (
                prev.grossHours === next.grossHours
                && prev.effectiveHours === next.effectiveHours
                && prev.remainingHours === next.remainingHours
            ) ? prev : next);
        };
        updateLiveAttendance();
        const interval = setInterval(updateLiveAttendance, LIVE_UPDATE_INTERVAL_MS);
        return () => clearInterval(interval);

    }, [dashboardData?.punchInTime, daySummary?.break_hours]);

    useEffect(() => {
        const updateTimestamp = () => {
            const now = new Date();
            setCurrentTimestamp(
                now.toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                })
            );
        };

        updateTimestamp();
        const interval = setInterval(updateTimestamp, 1000);

        return () => clearInterval(interval);
    }, []);

    // Stats calculation
    const normalizedStatus = String(dashboardData?.lastStatus ?? '').trim().toLowerCase();
    const isPunchedIn = normalizedStatus === 'in';
    const displayStatus = isPunchedIn ? PUNCHED_IN_STATUS : dashboardData?.lastStatus || DEFAULT_STATUS;

    const breakSeconds = timeToSeconds(daySummary?.break_hours || DEFAULT_GROSS_HOURS);
    const punchInSeconds = timeToSeconds(dashboardData?.punchInTime || '00:00:00');
    const estimatedTodayEndTime = isPunchedIn && dashboardData?.punchInTime
        ? secondsToMeridianTime(punchInSeconds + REQUIRED_WORK_SECONDS + breakSeconds)
        : '--:--:--';

    const stats: DashboardStats = {
        totalEmployees: dashboardData?.totalActiveEmployees?.total_active_employees || '0',
        maleEmployees: dashboardData?.totalActiveEmployees?.total_male_employees || '0',
        femaleEmployees: dashboardData?.totalActiveEmployees?.total_female_employees || '0',
        grossHours: liveAttendance.grossHours || daySummary?.gross_hours || DEFAULT_GROSS_HOURS,
        breakHours: daySummary?.break_hours || DEFAULT_GROSS_HOURS,
        effectiveHours: liveAttendance.effectiveHours || daySummary?.effective_hours || DEFAULT_GROSS_HOURS,
        estimatedTimeLeft: liveAttendance.remainingHours || daySummary?.remaining_hours || DEFAULT_REMAINING_HOURS,
        status: displayStatus,
        estimatedTodayEndTime,
    };

    // Birthdays derived data
    const birthdays = mapWithProfilePicture(dashboardData?.todayBirthdays || []);
    const upcomingBirthdays = mapWithProfilePicture(dashboardData?.upcomingBirthdays || []);
    const birthdaysCardClass = `shadow-sm border-0 overflow-hidden${isExpandedBirthdays ? ' h-100' : ''}`;
    const handleBirthdaysToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsExpandedBirthdays?.((prev) => !prev);
    };

    const handleNewJoineesToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation();
        setIsExpandedNewJoinees((prev) => !prev);
    };

    const handleAnniversariesToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation();
        setIsExpandedAnniversaries((prev) => !prev);
    };

    // NewJoinees derived data
    const employees = mapWithProfilePicture(dashboardData?.newJoineesToday || []);
    const recentJoinees = mapWithProfilePicture(dashboardData?.recentJoinees || []);
    const newJoineesCardClass = `shadow-sm border-0 overflow-hidden${isExpandedNewJoinees ? ' h-100' : ''}`;

    // WorkAnniversaries derived data
    const anniversaries = mapWithProfilePicture(dashboardData?.todayAnniversaries || []);
    const upcomingAnniversaries = mapWithProfilePicture(dashboardData?.upcomingAnniversaries || []);
    const anniversariesCardClass = `shadow-sm border-0 overflow-hidden${isExpandedAnniversaries && anniversaries.length > 0 ? ' h-100' : ''}`;

    return {
        ...query,
        stats,
        dashboardData,
        summaryCardConfigs,
        attendanceCardConfigs,
        currentTimestamp,
        isPunchedIn,
        t,
        isExpandedBirthdays,
        setIsExpandedBirthdays,
        isExpandedNewJoinees,
        setIsExpandedNewJoinees,
        isExpandedAnniversaries,
        setIsExpandedAnniversaries,
        // Birthdays
        birthdays,
        upcomingBirthdays,
        birthdaysCardClass,
        handleBirthdaysToggle,
        // NewJoinees
        employees,
        recentJoinees,
        newJoineesCardClass,
        handleNewJoineesToggle,
        // WorkAnniversaries
        anniversaries,
        upcomingAnniversaries,
        anniversariesCardClass,
        handleAnniversariesToggle,
    };
};
