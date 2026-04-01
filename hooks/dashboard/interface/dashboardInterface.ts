import type { MouseEvent } from "react";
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


export interface BirthdayData {
  id: number;
  name: string;
  department: string;
  avatar: string;
  profile_picture?: string;
  gender?: string | number;
  fallback_picture?: string;
}

export interface UpcomingBirthdayData {
  emp_number?: number;
  full_name?: string;
  emp_firstname?: string;
  emp_lastname?: string;
  profile_picture?: string;
  formatted_birthday?: string;
  birthday_on?: string;
  gender?: string | number;
  fallback_picture?: string;
}

export interface BirthdaysProps {
    birthdays: BirthdayData[];
    upcomingBirthdays: UpcomingBirthdayData[];
    birthdaysCardClass: string;
    isExpandedBirthdays: boolean;
    onToggle: (e: MouseEvent<HTMLButtonElement>) => void;
}

export interface NewJoineesData {
  id: number;
  name: string;
  position: string;
  joinDate: string;
  avatar: string;
  profile_picture?: string;
  gender?: string | number;
  fallback_picture?: string;
}
export interface RecentJoineesData {
  emp_firstname?: string;
  emp_lastname?: string;
  full_name?: string;
  profile_picture?: string;
  join_date?: string;
  gender?: string | number;
  fallback_picture?: string;
}
export interface NewJoineesProps {
    employees: NewJoineesData[];
    recentJoinees: RecentJoineesData[];
    newJoineesCardClass: string;
    isExpandedNewJoinees: boolean;
    onToggle: (e: MouseEvent<HTMLButtonElement>) => void;
}

export interface AnniversaryData {
  id: number;
  name: string;
  yearsCompleted: number;
  position: string;
  avatar: string;
  profile_picture?: string;
  gender?: string | number;
  fallback_picture?: string;
}

export interface UpcomingAnniversaryData {
  emp_firstname?: string;
  emp_lastname?: string;
  full_name?: string;
  profile_picture?: string;
  formatted_anniversary?: string;
  total_years_of_experience?: string;
  gender?: string | number;
}
export interface WorkAnniversariesProps {
    anniversaries: AnniversaryData[];
    upcomingAnniversaries: UpcomingAnniversaryData[];
    anniversariesCardClass: string;
    isExpandedAnniversaries: boolean;
    onToggle: (e: MouseEvent<HTMLButtonElement>) => void;
}