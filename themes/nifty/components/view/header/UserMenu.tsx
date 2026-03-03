'use client';
import Image from 'next/image';
import { ASSET_BASE } from "@/themes/nifty/utils/assets";
import { useLogout } from '@/hooks/useLogout';
import { useCurrentUser } from '@/stores/useUserStore';
import { decryptPayload } from '@/utils/decryptPayload';
import { getParsedUser } from '@/utils/getParsedUser';
import Link from 'next/link';

export default function UserMenu() {
    const { handleLogout } = useLogout();
    const user = useCurrentUser();
    const parsedUser = getParsedUser(user);
    const profileImage = parsedUser?.employee?.profile_picture?.startsWith('data:image')
        ? parsedUser.employee.profile_picture
        : `${ASSET_BASE}/img/profile-photos/4.png`;
    const userName = parsedUser?.employee?.full_name || parsedUser?.username || 'User';

    return (
        <div className="dropdown">
            <button
                className="header__btn btn btn-icon btn-sm"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                <img
                    className="rounded-circle"
                    src={profileImage}
                    alt="Profile Picture"
                    width={25}
                    height={25}
                    style={{ objectFit: 'cover' }}
                />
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
                    <a href="#" onClick={handleLogout} className="list-group-item list-group-item-action px-3 py-2 d-flex align-items-center border-top">
                        <i className="pli-unlock fs-5 me-2"></i>
                        <span>Sign Out</span>
                    </a>
                </div>
            </div>
        </div>
    );
}
