"use client";

import React from "react";
import NavItem from "./NavItem";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from '@/i18n/navigation';

export default function LogoutNavigation() {
  const currentPath = usePathname();
  const t = useTranslations();
  const router = useRouter();

  const handleLogout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    // Determine base domain to clear cookies across subdomains
    const hostname = window.location.hostname;
    const domain = hostname.includes('.') ? `; domain=.${hostname.split('.').slice(-2).join('.')}` : '';

    // Clear all auth cookies (both current and base domain)
    document.cookie = "authToken=; path=/; max-age=0";
    document.cookie = `authToken=; path=/; max-age=0${domain}`;
    document.cookie = "access_token=; path=/; max-age=0";
    document.cookie = `access_token=; path=/; max-age=0${domain}`;

    // Clear local storage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    // Navigate using Next.js router for client-side transition
    router.push("/login");
  };

  const logoutItems = [
    { label: t('header.thisDeviceOnly') || "This device only", path: "#" },
    { label: t('header.allDevices') || "All Devices", path: "#" },
    { label: t('header.lockScreen'), path: "#", disabled: true },
  ];

  return (
    <div className="mainnav__bottom-content border-top pb-2">
      <ul id="mainnav" className="mainnav__menu nav flex-column">
        <NavItem
          label={t('header.logout')}
          icon="pli-unlock"
          subItems={logoutItems}
          currentPath={currentPath}
        />
      </ul>
    </div>
  );
}