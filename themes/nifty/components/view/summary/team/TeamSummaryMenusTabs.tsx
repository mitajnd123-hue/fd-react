'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import type { TeamSummaryMenu } from '@/hooks/summary/useTeamSummaryMenus';
import type { SummaryTeamType } from './teamSummaryHelpers';

interface TeamSummaryMenusTabsProps {
  menus: TeamSummaryMenu[] | undefined;
  tab: SummaryTeamType;
  setTab: (tab: SummaryTeamType) => void | Promise<void>;
  menusLoading: boolean;
  menusError: unknown;
}

const TeamSummaryMenusTabs: React.FC<TeamSummaryMenusTabsProps> = ({ menus, tab, setTab, menusLoading, menusError }) => {
  const t = useTranslations();

  const handleTabClick = (menuType: SummaryTeamType) => {
    void setTab(menuType);
  };

  if (menusLoading) {
    return (
      <div className="d-flex align-items-center gap-2 mb-3 placeholder-glow" aria-hidden="true">
        <span className="placeholder rounded-pill d-inline-block px-5 py-2"></span>
        <span className="placeholder rounded-pill d-inline-block px-5 py-2"></span>
      </div>
    );
  }

  if (menusError) {
    return (
      <ul className="nav nav-pills mb-3 gap-2" role="tablist">
        <li className="nav-item">
          <span className="text-danger">{t('followBack.my-team.failedToLoadMenus')}</span>
        </li>
      </ul>
    );
  }

  if (!menus || !Array.isArray(menus)) return null;

  return (
    <ul className="nav nav-pills mb-3 gap-2" role="tablist">
      {menus.map((menu) => {
        const menuType = (menu.type === 'indirect' ? 'indirect' : 'direct') as SummaryTeamType;
        const menuLabel = menuType === 'indirect'
          ? t('followBack.my-team.indirectReports')
          : t('followBack.my-team.directReports');

        return (
          <li className="nav-item" role="presentation" key={menu.type || menu.id}>
            <button
              className={`nav-link${tab === menuType ? ' active bg-primary text-white' : ''}`}
              onClick={() => handleTabClick(menuType)}
              type="button"
              role="tab"
              aria-selected={tab === menuType}
            >
              {menuLabel}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default TeamSummaryMenusTabs;
