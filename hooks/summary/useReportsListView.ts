'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  getEmployeeDepartment,
  getEmployeeEmail,
  getEmployeeJobTitle,
  getLeaveDisplay,
  getTeamEmployeeAvatar,
  getTeamEmployeeLocation,
  getTeamEmployeeName,
  normalizeStatus,
  type TeamSummaryEmployee,
} from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

export type ReportCardItem = {
  key: string | number;
  employee: TeamSummaryEmployee;
  fullName: string;
  photoUrl: string;
  jobTitle: string;
  leave: string;
  showLeaveBadge: boolean;
  status: string;
  statusClassName: string;
  metaItems: Array<{ label: string; value: string; icon: string }>;
};

const DEFAULT_REPORTS_PER_ROW = 4;
const LOAD_DELAY_MS = 180;

const getReportsPerRow = () => {
  if (typeof window === 'undefined') return DEFAULT_REPORTS_PER_ROW;
  if (window.innerWidth >= 1200) return 4;
  if (window.innerWidth >= 992) return 3;
  if (window.innerWidth >= 576) return 2;
  return 1;
};

export function useReportsListView(reports: TeamSummaryEmployee[]) {
  const t = useTranslations();
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reportsPerRow, setReportsPerRow] = useState(() => getReportsPerRow());
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasUserScrolled, setHasUserScrolled] = useState(false);

  const reportCards = useMemo<ReportCardItem[]>(() => {
    const notSet = t('followBack.my-team.notSet');

    const leaveLabelMap: Record<string, string> = {
      LEAVE: t('followBack.my-team.statusLeave'),
      NO_LEAVE: t('followBack.my-team.noLeave'),
    };

    const statusLabelMap: Record<string, string> = {
      IN: t('followBack.my-team.statusIn'),
      OUT: t('followBack.my-team.statusOut'),
      NOT_IN_YET: t('followBack.my-team.statusNotInYet'),
      LEAVE: t('followBack.my-team.statusLeave'),
    };

    const statusClassMap: Record<string, string> = {
      IN: 'bg-success',
      OUT: 'bg-danger',
    };

    return reports.map((employee, index) => {
      const rawStatus = employee.status || '';
      const normalizedStatus = normalizeStatus(rawStatus);
      const { leave, showLeaveBadge } = getLeaveDisplay(employee.leave || '', leaveLabelMap);

      return {
        key: employee.emp_number ?? index,
        employee,
        fullName: getTeamEmployeeName(employee),
        photoUrl: getTeamEmployeeAvatar(employee),
        jobTitle: getEmployeeJobTitle(employee, notSet),
        leave,
        showLeaveBadge,
        status: statusLabelMap[normalizedStatus] || rawStatus,
        statusClassName: statusClassMap[normalizedStatus] || 'bg-secondary',
        metaItems: [
          { label: t('table.location'), value: getTeamEmployeeLocation(employee), icon: 'pli-map-marker' },
          { label: t('table.department'), value: getEmployeeDepartment(employee, notSet), icon: 'pli-id-card' },
          { label: t('common.email'), value: getEmployeeEmail(employee, notSet), icon: 'pli-mail' },
        ],
      };
    });
  }, [reports, t]);

  const initialVisibleCount = reportsPerRow * 2;
  const [pagination, setPagination] = useState(() => ({
    reportsRef: reports,
    reportsPerRow,
    visibleCount: initialVisibleCount,
  }));

  const isStaleContext = pagination.reportsRef !== reports || pagination.reportsPerRow !== reportsPerRow;
  const visibleCount = isStaleContext ? initialVisibleCount : pagination.visibleCount;
  const hasReportCards = reportCards.length > 0;
  const hasMore = visibleCount < reportCards.length;
  const visibleReportCards = reportCards.slice(0, visibleCount);

  const loadNextRow = () => {
    setPagination((prev) => {
      const currentVisibleCount =
        prev.reportsRef === reports && prev.reportsPerRow === reportsPerRow ? prev.visibleCount : initialVisibleCount;

      return {
        reportsRef: reports,
        reportsPerRow,
        visibleCount: Math.min(currentVisibleCount + reportsPerRow, reportCards.length),
      };
    });
  };

  const queueLoadNextRow = () => {
    if (!hasMore || isLoadingMore) return;

    setIsLoadingMore(true);
    if (loadTimerRef.current) {
      clearTimeout(loadTimerRef.current);
    }

    loadTimerRef.current = setTimeout(() => {
      loadNextRow();
      setIsLoadingMore(false);
      loadTimerRef.current = null;
    }, LOAD_DELAY_MS);
  };

  useEffect(() => {
    const onResize = () => {
      const nextPerRow = getReportsPerRow();
      setReportsPerRow((prev) => (prev === nextPerRow ? prev : nextPerRow));
    };

    const onScroll = () => {
      setHasUserScrolled((prev) => prev || window.scrollY > 0);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current) {
        clearTimeout(loadTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const node = bottomSentinelRef.current;
    if (!node || !hasMore || !hasUserScrolled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) return;

        queueLoadNextRow();
      },
      {
        root: null,
        rootMargin: '80px 0px',
        threshold: 0,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, hasUserScrolled, isLoadingMore]);

  return {
    hasReportCards,
    visibleReportCards,
    bottomSentinelRef,
    hasMore,
    isLoadingMore,
  };
}