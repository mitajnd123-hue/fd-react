import { usePathname } from "next/navigation";
import NavCategory from "./NavCategory";
import NavItem from "./NavItem";
import { useTranslations } from "next-intl";

import { isLegacyPath, LEGACY_CONFIG } from "@/legacy-bridge";

interface SubItem {
  label: string;
  path?: string;
  isExternal?: boolean;
  subItems?: SubItem[]; // Nested submenus 
}

interface MenuItem {
  label: string;
  icon: string;
  path?: string;
  subItems?: SubItem[];
}

interface MenuGroup {
  caption?: string;
  items: MenuItem[];
}

export default function NavigationItem() {
  const currentPath = usePathname();
  const t = useTranslations();

  const menuGroups: MenuGroup[] = [
    {

      items: [
        {
          label: t('followBack.home'),
          icon: "pli-home",
          path: "/"
        },
      ]
    },
    {
      // caption: t('followBack.oldPMS'),
      items: [
        {
          label: t('followBack.me.title'),
          icon: "pli-male",
          subItems: [
            { label: t('followBack.me.attendance'), path: "/attendance/me/index" },
            { label: t('followBack.me.leave'), path: "/leave/me/index" },
            { label: t('followBack.me.performance'), path: "/performance/my/dashboard" },
            { label: t('followBack.me.ewf'), path: "/ewf/my/index" },
            { label: t('followBack.me.helpdesk'), path: "/helpdesk/me/summary" },
            { label: t('followBack.me.aps'), path: "/aps/me/index" },
            { label: t('followBack.me.timesheet'), path: "/timesheet/me/index" },

          ]
        },
      ]
    },
    {
      items: [
        {
          label: t('followBack.my-team.title'),
          icon: "pli-conference",
          subItems: [
            { label: t('followBack.my-team.attendance'), path: "/attendance/me/index" },
            { label: t('followBack.my-team.leave'), path: "/leave/team/index" },
            { label: t('followBack.my-team.performance'), path: "/performance/team/index" },
            { label: t('followBack.my-team.pms'), path: "/pms/team/summary" },
            { label: t('followBack.my-team.aps'), path: "/aps/team/index" },
            { label: t('followBack.my-team.timesheet'), path: "/timesheet/team/team-list" },

          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.org.title'),
          icon: "pli-building",
          subItems: [
            { label: t('followBack.org.employeeAgTable'), path: "/org/employee-ag-table" },
            { label: t('followBack.org.employeeTanStackTable'), path: "/org/employee-tanstack-table" },
          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.time-attend'),
          icon: "pli-timer",
          path: "/attendance/default/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.timesheet'),
          icon: "pli-receipt-4",
          path: "/timesheet/all-timesheet/all-employees"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.performance-review'),
          icon: "pli-star",
          path: "/performance/default/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.ewf'),
          icon: "pli-safe-box",
          subItems: [
            { label: 'Dashboard', path: '/ewf/default/index' },
            { label: 'Members', path: '/ewf/employee/index' },
            { label: 'Loans', path: '/ewf/loan/index' },
            { label: 'Ledger', path: '/ewf/ledger/index' },
            { label: 'Settings', path: '/ewf/setting/index' },
            { label: 'My EWF', path: '/ewf/my/index' },
          ]
        },
      ]
    },
    {
      items: [
        {
          label: t('followBack.event-management.title'),
          icon: "pli-calendar",
          subItems: [
            { label: t('followBack.event-management.games'), path: "/act-teams/points-table" },
            { label: t('followBack.event-management.teams'), path: "/act-teams/teams" },
            {
              label: t('followBack.event-management.configuration'), subItems: [
                { label: t('followBack.event-management.year'), path: "/activity-year/index" },
                { label: t('followBack.event-management.teams'), path: "/act-teams/index" },
              ]
            },

          ]
        },
      ]
    },
    {
      items: [
        {
          label: t('followBack.auction.title'),
          icon: "pli-money-bag",
          subItems: [
            { label: t('followBack.auction.dashboard'), path: "/auction/dashboard" },
            { label: t('followBack.auction.teams'), path: "/act-year-team/index" },
            { label: t('followBack.auction.category'), path: "/act-category/index" },
            { label: t('followBack.auction.players'), path: "/auction/players" },
            { label: t('followBack.auction.configuration'), path: "/auction/index" },

          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.help-desk'),
          icon: "pli-question",
          path: "/helpdesk/summary/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.pms'),
          icon: "pli-paper-plane",
          path: "/pms/summary/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.aps'),
          icon: "pli-computer-secure",
          path: "/aps/summary/index"
        },
      ]
    },
    {
      // caption: t('navigation.settings'),
      items: [
        {
          label: t('navigation.settings'),
          icon: "pli-gear",
          subItems: [
            { label: t('navigation.preference'), path: "/preference" },



          ]
        },

      ]
    },
    {
      caption: t('navigation.examples'),
      items: [
        {
          label: t('navigation.charts'),
          icon: "pli-bar-chart",
          subItems: [
            { label: t('navigation.charts'), path: "/charts-dashboard" },

          ]
        },
        {
          label: t('table.title'),
          icon: "pli-receipt-4",
          subItems: [
            { label: t('agtable.title'), path: "/agtables" },
            { label: t('tanstack.title'), path: "/tanstack-tables" },



          ]
        },
        {
          label: t('form.generalFormsTitle'),
          icon: "pli-pen-5",
          subItems: [
            { label: t('form.generalFormsTitle'), path: "/forms-general" },

          ]
        },
      ]
    },

  ];

  // Recursively process subItems to mark legacy paths
  const processSubItems = (subItems?: SubItem[]): SubItem[] | undefined => {
    return subItems?.map(subItem => {
      const isLegacy = !!subItem.path && isLegacyPath(subItem.path);
      // const isLegacy = LEGACY_CONFIG.isFailoverEnabled && !!subItem.path && isLegacyPath(subItem.path);
      return {
        ...subItem,
        isExternal: subItem.isExternal ?? (isLegacy ? true : undefined),
        subItems: processSubItems(subItem.subItems) // Recursive call માટે
      };
    });
  };

  // Automatically mark items as legacy based on path if failover is enabled
  const processedGroups = menuGroups.map(group => ({
    ...group,
    items: group.items.map(item => ({
      ...item,
      subItems: processSubItems(item.subItems)
    }))
  }));

  return (
    <>
      {processedGroups.map((group, groupIndex) => (
        group.items.length > 0 && (
          <NavCategory key={groupIndex} caption={group.caption}>
            {group.items.map((item, itemIndex) => (
              <NavItem
                key={itemIndex}
                label={item.label}
                icon={item.icon}
                path={item.path}
                subItems={item.subItems}
                currentPath={currentPath}
              />
            ))}
          </NavCategory>
        )
      ))}
    </>
  );
}