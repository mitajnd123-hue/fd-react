export interface DashboardStats {
    totalEmployees: string;
    maleEmployees: string;
    femaleEmployees: string;
    grossHours: string;
    breakHours: string;
    effectiveHours: string;
    estimatedTimeLeft: string;
    status: string;
    estimatedTodayEndTime: string;
}

export type AttendanceStatsKey = 'grossHours' | 'breakHours' | 'effectiveHours' | 'estimatedTimeLeft';
export type SummaryStatsKey = 'totalEmployees' | 'maleEmployees' | 'femaleEmployees';

export interface DashboardSummaryCardConfig {
    id: string;
    title: string;
    valueKey: SummaryStatsKey;
    cardClass: string;
    bubbleClass: string;
    iconClass: string;
    iconWrapperClass: string;
}

export interface DashboardAttendanceCardConfig {
    id: string;
    title: string;
    valueKey: AttendanceStatsKey;
    cardClass: string;
    iconClass: string;
    iconWrapperClass: string;
    footerClass: string;
}

export interface DashboardAttendanceCardsProps {
    stats: {
        grossHours: string;
        breakHours: string;
        effectiveHours: string;
        estimatedTimeLeft: string;
    };
    cards: DashboardAttendanceCardConfig[];
}

export interface DashboardSummaryCardsProps {
    stats: {
        totalEmployees: string;
        maleEmployees: string;
        femaleEmployees: string;
    };
    cards: DashboardSummaryCardConfig[];
}

export interface LiveAttendanceState {
    grossHours: string;
    effectiveHours: string;
    remainingHours: string;
}
