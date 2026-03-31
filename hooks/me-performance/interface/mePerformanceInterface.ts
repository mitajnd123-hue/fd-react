
export type PerformanceTabKey = 'dashboard' | 'reviews' | 'kpis';

export interface PerformanceTabsProps {
    activeTab: PerformanceTabKey;
    className?: string;
}

export type DashboardSummary = {
    employeeId: string;
    startDateRaw: string;
    endDateRaw: string;
    periodStart: string;
    periodEnd: string;
    performanceMonth: string;
    nextAppraisalDate: string;
    performanceScore: number;
    performanceAvgScore: number;
};