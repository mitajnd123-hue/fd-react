import { usePathname, useSearchParams } from "next/navigation";
import NavCategory from "./NavCategory";
import NavItem from "./NavItem";
import { useTranslations } from "next-intl";

import { isYiiLegacyPath } from "@/legacy-bridge";
import { useNavigation } from "@/hooks/navigation/useNavigation";

interface SubItem {
  label: string;
  path?: string;
  isExternal?: boolean;
  visible?: boolean;
  subItems?: SubItem[]; // Nested submenus 
}

interface MenuItem {
  label: string;
  icon: string;
  path?: string;
  subItems?: SubItem[];
  visible?: boolean;
}

interface MenuGroup {
  caption?: string;
  items: MenuItem[];
}

export default function NavigationItem() {
  const currentPath = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations();
  const returnUrl = searchParams.get("returnUrl") || undefined;

  const { data: navigationContext } = useNavigation({
    path: currentPath || "/",
    returnUrl,
  });

  const visibility = navigationContext?.visibility;
  const isManager = navigationContext?.is_manager || false;
  const isNavigationContextLoaded = Boolean(navigationContext);
  const roles = navigationContext?.exist_roles || [];
  const permissions = navigationContext?.exist_permission || [];
  const hasRole = (role: string) => !isNavigationContextLoaded || roles.includes(role);
  const hasPermission = (permission: string) => !isNavigationContextLoaded || permissions.includes(permission);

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
            { label: t('followBack.me.attendance'), path: "/attendance" },
            { label: t('followBack.me.leave'), path: "/leave/me/index" },
            {
              label: t('followBack.me.performance'),
              subItems: [
                { label: t('followBack.me.myReviews'), path: "/me/performance/reviews" },
                { label: t('followBack.me.myKpis'), path: "/me/performance/kpis" },
              ]
            },
            { label: t('followBack.me.ewf'), path: "/ewf/my/index" },
            { label: t('followBack.me.helpdesk'), path: "/helpdesk/me/summary" },
            { label: t('followBack.me.timesheet'), path: "/pms/me/timesheet-index" },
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
          visible: visibility?.my_team,
          subItems: [
            { label: t('followBack.my-team.summary'), path: "/summary/team/index" },
            { label: t('followBack.my-team.attendance'), path: "/attendance/me/index" },
            { label: t('followBack.my-team.leave'), path: "/leave/team/index" },
            { label: t('followBack.my-team.performance'), path: "/performance/team/index" },
            { label: t('followBack.my-team.pms'), path: "/pms/team/summary" },
            { label: t('followBack.my-team.aps'), path: "/aps/team/index" },

          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.org.title'),
          icon: "pli-building",
          visible: visibility?.org,
          subItems: [
            { label: t('followBack.org.title'), path: "/org/default/index" },
            { label: t('followBack.org.employeeAgTable'), path: "/org/employee-ag-table" },
            { label: t('followBack.org.employeeTanStackTable'), path: "/org/employee-tanstack-table" },
          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.pms'),
          icon: "pli-paper-plane",
          visible: visibility?.pms_admin,
          path: "/pms/summary/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.aps'),
          icon: "pli-computer-secure",
          visible: visibility?.aps_admin,
          path: "/aps/summary/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.time-attend'),
          icon: "pli-timer",
          visible: visibility?.time_attend,
          path: "/attendance/default/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.performance-review'),
          icon: "pli-star",
          visible: visibility?.performance_review,
          path: "/performance/default/index"
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.ewf'),
          icon: "pli-safe-box",
          visible: visibility?.ewf,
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
          visible: visibility?.event_management,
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
          visible: visibility?.auction,
          subItems: [
            { label: t('followBack.auction.dashboard'), path: "/auction/dashboard", visible: hasPermission('/auction/dashboard') },
            { label: t('followBack.auction.teams'), path: "/act-year-team", visible: hasRole('SUPERADMIN') && hasPermission('/act-year-team/index') },
            { label: t('followBack.auction.category'), path: "/act-category", visible: hasRole('SUPERADMIN') && hasPermission('/act-category/index') },
            { label: t('followBack.auction.players'), path: "/auction/players", visible: hasRole('SUPERADMIN') && hasPermission('/auction/players') },
            { label: t('followBack.auction.configuration'), path: "/auction/config", visible: hasRole('SUPERADMIN') && hasPermission('/auction/index') },

          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('followBack.help-desk'),
          icon: "pli-question",
          visible: visibility?.help_desk,
          path: "/helpdesk/summary/index"
        },
      ]
    },
    {
      items: [
        {
          label: t('followBack.event.title'),
          icon: "pli-calendar-3",
          visible: visibility?.event,
          subItems: [
            { label: t('followBack.event.games'), path: "/act-team-player/index" },
            { label: t('followBack.event.teams'), path: "/act-teams/points-table" },
           

          ]
        },
      ]
    },
    {

      items: [
        {
          label: t('navigation.preference'),
          icon: "pli-gear",
          path: "/preference",
          visible: isNavigationContextLoaded && hasRole('SUPERADMIN') // Assuming preferences are tied to org visibility; adjust as needed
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
   // Recursively process subItems to mark legacy paths
  const processSubItems = (subItems?: SubItem[]): SubItem[] | undefined => {
    const processed = subItems?.map(subItem => {
      // Switch bridge: determine whether submenu links should navigate to Yii.
      const isLegacy = !!subItem.path && isYiiLegacyPath(subItem.path);
      return {
        ...subItem,
        isExternal: subItem.isExternal ?? (isLegacy ? true : undefined),
        subItems: processSubItems(subItem.subItems) // Recursive call માટે
      };
    });

    return processed?.filter((subItem) => {
      if (subItem.visible === false) {
        return false;
      }

      // Hide empty parent submenu entries (equivalent to Yii hideEmptyItems behavior).
      if (subItem.subItems && subItem.subItems.length === 0 && !subItem.path) {
        return false;
      }

      return true;
    });
  };

  // Automatically mark items as legacy based on path if failover is enabled
  const processedGroups = menuGroups.map(group => ({
    ...group,
    items: group.items
      .filter(item => item.visible !== false)
      .map(item => ({
        ...item,
        subItems: processSubItems(item.subItems)
      }))
      .filter(item => !item.subItems || item.subItems.length > 0)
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