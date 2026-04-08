'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  getEmployeeDepartment,
  getEmployeeEmail,
  getEmployeeJobTitle,
  getLeaveDisplay,
  getTeamEmployeeAvatar,
  getTeamEmployeeLocation,
  getTeamEmployeeName,
  type TeamSummaryEmployee,
} from '@/themes/nifty/components/view/summary/team/teamSummaryHelpers';
import { useEscapeKey } from '@/hooks/summary/summaryHookUtils';
import { useSummaryAttendanceNavigation } from '@/hooks/summary/useSummaryAttendanceNavigation';

type ViewportPosition = { top: number; left: number };

const MODAL_WIDTH = 520;
const VIEWPORT_MARGIN = 16;

type EmployeeModalParams = {
  isOpen: boolean;
  employee: TeamSummaryEmployee | null;
  anchorEl: HTMLButtonElement | null;
  onClose: () => void;
};

export function useEmployeeModalView({ isOpen, employee, anchorEl, onClose }: EmployeeModalParams) {
  const t = useTranslations();
  const canUseDOM = typeof window !== 'undefined' && typeof document !== 'undefined' && !!document.body;
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [modalPos, setModalPos] = useState<ViewportPosition>({ top: 90, left: 24 });

  const { openAttendanceForEmployee } = useSummaryAttendanceNavigation();

  const onOpenProfile = useCallback(() => {
    if (!employee) return;
    openAttendanceForEmployee(employee);
  }, [employee, openAttendanceForEmployee]);

  useEffect(() => {
    if (!isOpen || !canUseDOM) return;

    const updateModalPosition = () => {
      const nextViewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const modalWidth = Math.min(MODAL_WIDTH, nextViewportWidth - VIEWPORT_MARGIN * 2);
      const modalHeight = modalRef.current?.offsetHeight ?? 420;

      if (!anchorEl || !document.contains(anchorEl)) {
        setModalPos({
          top: Math.max(VIEWPORT_MARGIN, (viewportHeight - modalHeight) / 2),
          left: Math.max(VIEWPORT_MARGIN, (nextViewportWidth - modalWidth) / 2),
        });
        return;
      }

      const rect = anchorEl.getBoundingClientRect();
      const spaceRight = nextViewportWidth - rect.right - VIEWPORT_MARGIN;
      const spaceLeft = rect.left - VIEWPORT_MARGIN;
      const canPlaceRight = spaceRight >= modalWidth + 12;
      const canPlaceLeft = spaceLeft >= modalWidth + 12;

      const top = rect.top + rect.height / 2 - modalHeight / 2;

      let left: number;
      if (canPlaceRight) {
        left = rect.right + 12;
      } else if (canPlaceLeft) {
        left = rect.left - modalWidth - 12;
      } else {
        left = (nextViewportWidth - modalWidth) / 2;
      }

      left = Math.min(
        Math.max(VIEWPORT_MARGIN, left),
        Math.max(VIEWPORT_MARGIN, nextViewportWidth - modalWidth - VIEWPORT_MARGIN)
      );

      setModalPos({ top, left });
    };

    updateModalPosition();
    window.addEventListener('resize', updateModalPosition);
    window.addEventListener('scroll', updateModalPosition, true);

    return () => {
      window.removeEventListener('resize', updateModalPosition);
      window.removeEventListener('scroll', updateModalPosition, true);
    };
  }, [isOpen, anchorEl, canUseDOM]);

  useEscapeKey(isOpen && canUseDOM, onClose);

  useEffect(() => {
    if (!isOpen || !canUseDOM) return;

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (modalRef.current && modalRef.current.contains(target)) return;
      onClose();
    };

    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [isOpen, onClose, canUseDOM]);

  const memoValues = useMemo(() => {
    const notSet = t('followBack.my-team.notSet');
    const fullName = employee ? getTeamEmployeeName(employee) : notSet;
    const avatar = employee ? getTeamEmployeeAvatar(employee) : '';
    const title = getEmployeeJobTitle(employee ?? {}, notSet);
    const location = employee ? getTeamEmployeeLocation(employee) : notSet;
    const department = getEmployeeDepartment(employee ?? {}, notSet);
    const email = getEmployeeEmail(employee ?? {}, notSet);
    const phone = employee?.emp_mobile || employee?.phone || notSet;
    const workPhone = employee?.emp_work_phone || employee?.work_phone || notSet;
    const secondaryJobTitle = employee?.secondary_job_title || employee?.secondaryJobTitle || notSet;
    const businessUnit = employee?.business_unit_name || employee?.business_unit || 'NuWave Communications';

    const leaveLabelMap = { LEAVE: t('followBack.my-team.statusLeave') };
    const { leave, showLeaveBadge } = getLeaveDisplay(employee?.leave || '', leaveLabelMap);
    const detailRows = [
      [
        { label: t('table.location'), value: location },
        { label: t('followBack.my-team.workPhone'), value: workPhone },
      ],
      [
        { label: t('table.jobTitle'), value: title },
        { label: t('followBack.my-team.secondaryJobTitle'), value: secondaryJobTitle },
      ],
      [
        { label: t('table.department'), value: department },
        { label: t('followBack.my-team.businessUnit'), value: businessUnit },
      ],
    ];

    return {
      canUseDOM,
      modalRef,
      modalPos,
      fullName,
      avatar,
      title,
      email,
      phone,
      detailRows,
      leave,
      showLeaveBadge,
    };
  }, [employee, canUseDOM, modalPos, t]);

  return { ...memoValues, onOpenProfile };
}