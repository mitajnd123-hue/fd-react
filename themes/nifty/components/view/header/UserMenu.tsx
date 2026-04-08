'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useLogout } from '@/hooks/auth/logout/useLogout';
import { useCurrentUser } from '@/stores/useUserStore';
import { getParsedUser } from '@/utils/getParsedUser';
import { lockSession } from '@/utils/auth';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { getAvatarColor, getInitials } from '@/hooks/attendance/org/useEmployeeList';

export default function UserMenu() {
    const t = useTranslations();
    const lockShortcutHint = 'Press Ctrl+Shift+L to lock';
    const { handleLogout } = useLogout();
    const user = useCurrentUser();
    const parsedUser = getParsedUser(user);
    const imgSrc = parsedUser?.employee?.profile_picture || null;
    const [showInitials, setShowInitials] = useState(!imgSrc);

    useEffect(() => {
        setShowInitials(!imgSrc);
    }, [imgSrc]);

    const userName = parsedUser?.employee?.emp_firstname && parsedUser?.employee?.emp_lastname
        ? `${parsedUser.employee.emp_firstname} ${parsedUser.employee.emp_lastname}`
        : parsedUser?.employee?.full_name || parsedUser?.username || 'User';

    const handleLockScreen = (e: React.MouseEvent) => {
        e.preventDefault();
        const currentPath = typeof window !== 'undefined'
            ? `${window.location.pathname}${window.location.search}${window.location.hash}`
            : '/';
        lockSession(parsedUser?.username, currentPath);
    };

    return (
        <div className="dropdown">
            <button
                className="header__btn btn btn-icon btn-sm"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                {!showInitials && imgSrc ? (
                    <Image
                        className="rounded-circle"
                        src={imgSrc}
                        alt="Profile Picture"
                        width={25}
                        height={25}
                        style={{ objectFit: 'cover' }}
                        onError={() => setShowInitials(true)}
                    />
                ) : (
                    <span
                        className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white bg-${getAvatarColor(userName)}`}
                        style={{ width: 25, height: 25, fontSize: '0.6rem' }}
                    >
                        {getInitials(userName)}
                    </span>
                )}
            </button>

            <div className="dropdown-menu dropdown-menu-end p-0" style={{ minWidth: '250px' }}>
                {/* User dropdown header with name */}
                <div className="border-bottom px-3 py-2">
                    <h6 className="mb-0 fw-semibold">{userName}</h6>
                </div>

                {/* Menu items */}
                <div className="list-group list-group-borderless">
                    <Link href="/profile" className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center">
                        <i className="pli-male fs-5 me-2"></i>
                        <span>View Profile</span>
                    </Link>
                    <Link href="/my-profile/change-password" className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center">
                        <i className="pli-lock-2 fs-5 me-2"></i>
                        <span>Change Password</span>
                    </Link>
                    <Link href="/my-profile/change-lock-pin" className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center">
                        <i className="pli-type-pass fs-5 me-2"></i>
                        <span>Change Lock PIN</span>
                    </Link>
                    {/* <Link href="#" onClick={handleLockScreen} title={lockShortcutHint} className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center">
                        <i className="pli-computer-secure fs-5 me-2"></i>
                        <span>{t('header.lockScreen')}</span>
                    </Link> */}
                    <Link
                        href="#"
                        onClick={(e) => {
                            if (!parsedUser?.has_lock_pin) {
                                e.preventDefault(); // Prevent action if user cannot lock
                                return;
                            }
                            handleLockScreen(e);
                        }}
                        title={!parsedUser?.has_lock_pin ? 'Lock unavailable' : lockShortcutHint}
                        className={`list-group-item list-group-item-action px-3 py-2 d-flex align-items-center  ${!parsedUser?.has_lock_pin ? 'disabled text-muted' : ''}`}
                        aria-disabled={!parsedUser?.has_lock_pin} // accessibility
                    >
                        <i className="pli-computer-secure fs-5 me-2" />
                        <span className="ms-1">{t('header.lockScreen')}</span>
                    </Link>

                    <Link href="#" onClick={handleLogout} className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center border-top">
                        <i className="pli-unlock fs-5 me-2"></i>
                        <span>Sign Out</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
