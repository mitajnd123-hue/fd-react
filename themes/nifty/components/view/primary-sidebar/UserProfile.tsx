"use client";

import Image from 'next/image';
import Link from 'next/link';
import { ASSET_BASE } from "@/themes/nifty/utils/assets";
import { useTranslations } from 'next-intl';
import { useCurrentUser } from '@/stores/useUserStore';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { usePreferences } from '@/hooks/preferences/usePreferences';
import { useEffect, useState } from 'react';
import { getParsedUser } from '@/utils/getParsedUser';
import { useLogout } from '@/hooks/auth/logout/useLogout';
import { lockSession } from '@/utils/auth';

function LoadingTrigger() {
  const { showLoading, hideLoading } = useLoading();
  useEffect(() => {
    showLoading();
    const timer = setTimeout(hideLoading, 1000);
    return () => clearTimeout(timer);
  }, [showLoading, hideLoading]);
  return null;
}

export default function UserProfile() {
  const t = useTranslations();
  const lockShortcutHint = 'Press Ctrl+Shift+L to lock';
  const user = useCurrentUser();
  const parsedUser = getParsedUser(user);
  const { handleLogout } = useLogout();
  const handleLockScreen = (e: React.MouseEvent) => {
    e.preventDefault();
    const currentPath = typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : '/';
    lockSession(parsedUser?.username, currentPath);
  };
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  // Display user info if available, otherwise show defaults
  // const displayName = user
  //   ? (user.employee?.full_name ||
  //     (user.firstName && user.lastName
  //       ? `${user.firstName} ${user.lastName}`
  //       : user.username))
  //   : 'Guest User';
  const displayName = parsedUser
    ? (
      parsedUser.employee?.full_name ||
      (parsedUser.firstName && parsedUser.lastName
        ? `${parsedUser.firstName} ${parsedUser.lastName}`
        : parsedUser.username)
    )
    : "Guest User";
  // const profileImage = parsedUser?.employee?.profile_picture?.startsWith('data:image')
  //   ? parsedUser.employee.profile_picture
  //   : `${ASSET_BASE}/img/profile-photos/4.png`;
  const fallbackImage = `${ASSET_BASE}/img/profile-photos/4.png`;
  const [imgSrc, setImgSrc] = useState<string>(
    parsedUser?.employee?.profile_picture || fallbackImage
  );
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (parsedUser?.employee?.profile_picture) {
      setImgSrc(parsedUser.employee.profile_picture);
    }
  }, [parsedUser?.employee?.profile_picture]);

  const displayRole = parsedUser?.role || parsedUser?.roles?.[0] || 'User';
  const displayEmail = parsedUser?.employee?.emp_work_email || parsedUser?.email || '';

  const { data: preferences, isLoading } = usePreferences();

  const StickyNavigationProfile = Boolean(preferences?.sidebar_widget_profile);

  return (

    <div
      id="_dm-mainnavProfile"
      className={`mainnav__widget my-3 hv-outline-parent ${StickyNavigationProfile ? '' : 'd-none'}`}
    >
      {/* Profile picture  */}
      <div className="mininav-toggle text-center py-2">
        {!imgLoaded && (
          <Image
            className="mainnav__avatar img-md rounded-circle hv-oc"
            src={fallbackImage}
            alt="Profile Picture"
            width={48}
            height={48}
          />
        )}
        <Image
          className="mainnav__avatar img-md rounded-circle hv-oc"
          src={imgSrc}
          alt="Profile Picture"
          width={48}
          height={48}
          style={!imgLoaded ? { display: 'none' } : {}}
          onLoad={() => setImgLoaded(true)}
          onError={() => { setImgSrc(fallbackImage); setImgLoaded(true); }}
        />
      </div>
      <div className="mininav-content collapse d-mn-max">
        <span data-popper-arrow="" className="arrow" />
        <div className="d-grid">
          {/* User name and position */}
          <button
            className="mainnav-widget-toggle d-block btn border-0 p-2 text-wrap w-100"
            data-bs-toggle="collapse"
            data-bs-target="#usernav"
            aria-expanded="false"
            aria-controls="usernav"
          >
            <span className="dropdown-toggle d-flex justify-content-center align-items-center text-wrap">
              <h5 className="mb-0 text-wrap text-break">{displayName}</h5>
            </span>
            <small className="text-body-secondary d-block">{displayRole}</small>
          </button>
          {/* Collapsed user menu */}
          <div id="usernav" className="nav flex-column collapse">
            <Link
              href="#"
              className="nav-link d-flex justify-content-between align-items-center"
            >
              <span>
                <i className="pli-mail fs-5 me-2" />
                <span className="ms-1">{t('navigation.mailbox')}</span>
              </span>
              <span className="badge bg-danger rounded-pill">14</span>
            </Link>
            <Link href="/profile" className="nav-link">
              <i className="pli-male fs-5 me-2" />
              <span className="ms-1">{t('navigation.profile')}</span>
            </Link>
            {/* <Link href="/preferences" className="nav-link">
              <i className="pli-gear fs-5 me-2" />
              <span className="ms-1">{t('header.settings')}</span>
            </Link> */}
            {/* <Link href="#" onClick={handleLockScreen} title={lockShortcutHint} className="nav-link">
              <i className="pli-computer-secure fs-5 me-2" />
              <span className="ms-1">{t('header.lockScreen')}</span>
            </Link> */}
            <Link
              href="#"
              onClick={(e) => {
                if (!parsedUser?.has_lock_pin) {
                  e.preventDefault(); // Prevent action if lock is not available
                  return;
                }
                handleLockScreen(e);
              }}
              title={!parsedUser?.has_lock_pin ? 'Lock unavailable' : lockShortcutHint}
              className={`nav-link list-group-item list-group-item-action px-3 py-2 d-flex align-items-center ${!parsedUser?.has_lock_pin ? 'disabled text-muted' : ''}`}
              aria-disabled={!parsedUser?.has_lock_pin} // for accessibility
            >
              <i className="pli-computer-secure fs-5 me-2" />
              <span className="ms-1">{t('header.lockScreen')}</span>
            </Link>
            <Link href="#" onClick={handleLogout} className="nav-link">
              <i className="pli-unlock fs-5 me-2" />
              <span className="ms-1">{t('header.logout')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>

  );
}