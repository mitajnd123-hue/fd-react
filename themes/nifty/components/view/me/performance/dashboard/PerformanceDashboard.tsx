'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import QueryProvider from '@/app/providers/QueryProvider';
import { useMePerformanceDashboard } from '@/hooks/me-performance/useMePerformance';
import PerformanceTabs from '@/themes/nifty/components/view/me/performance/common/PerformanceTabs';
import { buildBarOption, buildScorePieOption, clampScore, PerformanceBarPoint } from './chartOptions';

const ReactECharts = dynamic(() => import('echarts-for-react'), {
    ssr: false,
});

type DashboardSummary = {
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

const shortMonthFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
});

const longMonthFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
});

const fullDateFormatter = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
});

const toRecord = (value: unknown): Record<string, unknown> | null => {
    if (!value || typeof value !== 'object') {
        return null;
    }
    return value as Record<string, unknown>;
};

const toNumber = (value: unknown) => {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === 'string') {
        const normalized = value.replace(/,/g, '').trim();
        const parsed = Number(normalized);
        return Number.isFinite(parsed) ? parsed : NaN;
    }
    return NaN;
};

const parseDate = (value: unknown) => {
    if (typeof value !== 'string' || !value.trim()) {
        return null;
    }

    const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDateText = (value: unknown) => {
    const parsed = parseDate(value);
    if (!parsed) {
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
        return '-';
    }

    return fullDateFormatter.format(parsed);
};

const formatMonthText = (value: unknown) => {
    const parsed = parseDate(value);
    if (!parsed) {
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
        return '-';
    }

    return shortMonthFormatter.format(parsed);
};

const buildPeriodLabel = (startDate: unknown, endDate: unknown) => {
    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (start && end) {
        return `${longMonthFormatter.format(start)} - ${longMonthFormatter.format(end)}`;
    }

    if (start) {
        return longMonthFormatter.format(start);
    }

    if (end) {
        return longMonthFormatter.format(end);
    }

    return 'Performance Period';
};

const extractDashboardSummary = (payload: unknown): DashboardSummary => {
    const source = toRecord(payload);
    if (!source) {
        return {
            employeeId: '-',
            startDateRaw: '',
            endDateRaw: '',
            periodStart: '-',
            periodEnd: '-',
            performanceMonth: '-',
            nextAppraisalDate: '-',
            performanceScore: 0,
            performanceAvgScore: 0,
        };
    }

    const startDateRaw = String(source.startDate ?? source.start_date ?? '');
    const endDateRaw = String(source.endDate ?? source.end_date ?? '');

    return {
        employeeId: String(source.employeeId ?? source.employee_id ?? '-'),
        startDateRaw,
        endDateRaw,
        periodStart: formatDateText(startDateRaw),
        periodEnd: formatDateText(endDateRaw),
        performanceMonth: String(source.performanceMonth ?? source.performance_month ?? '-'),
        nextAppraisalDate: formatDateText(source.nextAppraisalDate ?? source.next_appraisal_date),
        performanceScore: clampScore(toNumber(source.performanceScore ?? source.performance_score ?? 0)),
        performanceAvgScore: clampScore(toNumber(source.performanceAvgScore ?? source.performance_avg_score ?? 0)),
    };
};

const normalizePerformanceHistory = (payload: unknown): PerformanceBarPoint[] => {
    const source = toRecord(payload);
    if (!source) {
        return [];
    }

    const candidates = [
        source.employee_performance,
        source.employeePerformance,
        source.performanceRecords,
        source.records,
        source.data,
    ];

    const firstArray = candidates.find((candidate) => Array.isArray(candidate));
    if (!Array.isArray(firstArray)) {
        return [];
    }

    return firstArray
        .map((item, index) => {
            const row = toRecord(item);
            if (!row) {
                return null;
            }

            const rawDate = String(
                row.review_date ??
                row.reviewDate ??
                row.performance_month ??
                row.review_month ??
                row.date ??
                ''
            );

            const score = clampScore(toNumber(
                row.overall_score ??
                row.overallScore ??
                row.performance_score ??
                row.score ??
                row.value ??
                0
            ));

            return {
                label: rawDate ? formatMonthText(rawDate) : `Month ${index + 1}`,
                score,
            };
        })
        .filter((item): item is PerformanceBarPoint => Boolean(item));
};

const ScoreGauge: React.FC<{ title: string; score: number; isDarkTheme: boolean }> = ({ title, score, isDarkTheme }) => {
    const t = useTranslations();
    const option = useMemo(
        () => buildScorePieOption(title, score, t('followBack.me.score'), isDarkTheme ? '#ffffff' : '#212529'),
        [title, score, t, isDarkTheme]
    );
    return <ReactECharts option={option} style={{ height: 360 }} />;
};

const PerformanceDashboardContent: React.FC = () => {
    const t = useTranslations();
    const { data, isLoading, error } = useMePerformanceDashboard(true);
    const [isDarkTheme, setIsDarkTheme] = useState(false);

    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const root = document.documentElement;
        const applyTheme = () => {
            setIsDarkTheme(root.getAttribute('data-bs-theme') === 'dark');
        };

        applyTheme();
        const observer = new MutationObserver(applyTheme);
        observer.observe(root, { attributes: true, attributeFilter: ['data-bs-theme'] });

        return () => {
            observer.disconnect();
        };
    }, []);

    const summary = useMemo(() => extractDashboardSummary(data), [data]);
    const periodLabel = useMemo(() => buildPeriodLabel(summary.startDateRaw, summary.endDateRaw), [summary.startDateRaw, summary.endDateRaw]);
    const historyPoints = useMemo(() => normalizePerformanceHistory(data), [data]);
    const displayHistory = useMemo<PerformanceBarPoint[]>(() => {
        if (historyPoints.length > 0) {
            return historyPoints;
        }

        return [{
            label: summary.performanceMonth && summary.performanceMonth !== '-' ? summary.performanceMonth : 'Current',
            score: summary.performanceScore,
        }];
    }, [historyPoints, summary.performanceMonth, summary.performanceScore]);

    const performanceBarOption = useMemo(
        () => buildBarOption(displayHistory, `Performance for ${periodLabel}`, t('followBack.me.score'), isDarkTheme),
        [displayHistory, periodLabel, t, isDarkTheme]
    );

    return (
        <>
            <PageHeader
                title={t('followBack.me.dashboard')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), url: `/me/performance/dashboard` },
                    { label: t('followBack.me.performance'), url: `/me/performance/dashboard` },
                    { label: t('followBack.me.dashboard'), active: true },
                ]}
            />

            <PerformanceTabs activeTab="dashboard" />

            <Card>
                <div className="card-body" style={{ minHeight: 420 }}>
                    {isLoading && (
                        <div className="d-flex align-items-center justify-content-center h-100 py-5">
                            <BallSpinLoading />
                        </div>
                    )}

                    {!isLoading && error && (
                        <div className="alert alert-danger mb-0" role="alert">
                            {error.message || 'Failed to load Me Performance dashboard data.'}
                        </div>
                    )}

                    {!isLoading && !error && (
                        <div className="row g-4">
                            <div className="col-lg-6">
                                <ScoreGauge title={`Performance Score for ${summary.performanceMonth}`} score={summary.performanceScore} isDarkTheme={isDarkTheme} />
                            </div>
                            <div className="col-lg-6">
                                <ScoreGauge title={`Performance Score for ${periodLabel}`} score={summary.performanceAvgScore} isDarkTheme={isDarkTheme} />
                            </div>
                            <div className="col-12 mt-2 mt-lg-3">
                                <ReactECharts option={performanceBarOption} style={{ height: 420 }} />
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        </>
    );
};

const PerformanceDashboard: React.FC = () => {
    return (
        <QueryProvider>
            <PerformanceDashboardContent />
        </QueryProvider>
    );
};

export default PerformanceDashboard;
