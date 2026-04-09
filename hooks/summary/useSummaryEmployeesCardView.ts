'use client';
import { useState, useRef, useEffect, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { TeamSummaryEmployee } from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';

const EMPLOYEE_TILE_WIDTH = 80;
const EMPLOYEE_GRID_COLUMN_GAP = 32;
const DEFAULT_AVATARS_PER_ROW = 6;

type UseSummaryEmployeesCardViewOptions = {
  forceScroll?: boolean;
};

export function useSummaryEmployeesCardView(
  employees: TeamSummaryEmployee[],
  type: 'direct' | 'indirect' = 'direct',
  options: UseSummaryEmployeesCardViewOptions = {}
) {
  const t = useTranslations();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [avatarsPerRow, setAvatarsPerRow] = useState(DEFAULT_AVATARS_PER_ROW);
  const { forceScroll = false } = options;

  const rows = Math.ceil(employees.length / avatarsPerRow);
  const hasMoreThanTwoRows = rows > 2;
  const enableScroll = forceScroll || hasMoreThanTwoRows;
  const initialVisibleCount = avatarsPerRow * 2;

  const [pagination, setPagination] = useState(() => ({
    employeesRef: employees,
    type,
    avatarsPerRow,
    visibleCount: initialVisibleCount,
    isLoadingMore: false,
  }));

  const isStaleContext =
    pagination.employeesRef !== employees || pagination.type !== type || pagination.avatarsPerRow !== avatarsPerRow;
  const visibleCount = isStaleContext ? initialVisibleCount : pagination.visibleCount;
  const isLoadingMore = isStaleContext ? false : pagination.isLoadingMore;

  const hasMore = visibleCount < employees.length;
  const visibleEmployees = enableScroll ? employees.slice(0, visibleCount) : employees;
  const employeeGridStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${avatarsPerRow}, minmax(${EMPLOYEE_TILE_WIDTH}px, ${EMPLOYEE_TILE_WIDTH}px))`,
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const updateAvatarsPerRow = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;

      const nextAvatarsPerRow = Math.max(
        1,
        Math.floor((containerWidth + EMPLOYEE_GRID_COLUMN_GAP) / (EMPLOYEE_TILE_WIDTH + EMPLOYEE_GRID_COLUMN_GAP))
      );

      setAvatarsPerRow((prev) => (prev === nextAvatarsPerRow ? prev : nextAvatarsPerRow));
    };

    const resizeObserver = new ResizeObserver(() => {
      updateAvatarsPerRow();
    });

    resizeObserver.observe(container);
    window.requestAnimationFrame(updateAvatarsPerRow);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!enableScroll) return;

    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (isLoadingMore || !hasMore) return;

      const reachedBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 8;
      if (!reachedBottom) return;

      setPagination((prev) => ({
        employeesRef: employees,
        type,
        avatarsPerRow,
        visibleCount:
          prev.employeesRef === employees && prev.type === type && prev.avatarsPerRow === avatarsPerRow
            ? prev.visibleCount
            : initialVisibleCount,
        isLoadingMore: true,
      }));

      window.setTimeout(() => {
        setPagination((prev) => {
          const currentVisibleCount =
            prev.employeesRef === employees && prev.type === type && prev.avatarsPerRow === avatarsPerRow
              ? prev.visibleCount
              : initialVisibleCount;

          return {
            employeesRef: employees,
            type,
            avatarsPerRow,
            visibleCount: Math.min(currentVisibleCount + avatarsPerRow, employees.length),
            isLoadingMore: false,
          };
        });
      }, 280);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [avatarsPerRow, employees, employees.length, enableScroll, hasMore, initialVisibleCount, isLoadingMore, type]);

  return {
    t,
    employeeGridStyle,
    isLoadingMore,
    scrollRef,
    enableScroll,
    visibleEmployees,
  };
}
