"use client";

import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import type { ProfileAvatarProps } from '@/hooks/profile/interface/userProfileInterface';
import { getAvatarColor, getInitials } from "@/hooks/attendance/org/useEmployeeList";


export default function ProfileAvatar({
    name,
    avatarSrc,
    isUpdating,
    previewSrc,
    onPhotoupdated,
    onFileChange,
}: ProfileAvatarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const resolvedSrc = previewSrc || avatarSrc;
    const isTempSrc = Boolean(previewSrc);
    const altText = name?.trim() ? `${name} profile photo` : "Profile photo";

    const [imgSrc, setImgSrc] = useState<string>(resolvedSrc);
    const [showInitials, setShowInitials] = useState<boolean>(!resolvedSrc);

    useEffect(() => {
        if (resolvedSrc) {
            setImgSrc(resolvedSrc);
            setShowInitials(false);
        } else {
            setShowInitials(true);
        }
    }, [resolvedSrc]);

    return (
        <div className="position-relative hv-outline-parent hv-outline-inherit">
            {showInitials ? (
                <span
                    className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white hv-oc hv-outline bg-${getAvatarColor(name)} ${isUpdating ? "opacity-0" : ""}`}
                    style={{ width: 180, height: 180, fontSize: "3.5rem" }}
                    aria-label={altText}
                >
                    {getInitials(name)}
                </span>
            ) : (
                <Image
                    src={imgSrc}
                    alt={altText}
                    width={180}
                    height={180}
                    className={`rounded-circle hv-oc hv-outline ${isUpdating ? "opacity-0" : ""}`}
                    unoptimized={isTempSrc}
                    onError={() => setShowInitials(true)}
                />
            )}
            {isUpdating && (
                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 rounded-circle">
                    <BallSpinLoading />
                </div>
            )}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(event) => onFileChange?.(event, onPhotoupdated)}
            />
            <button
                type="button"
                className="btn btn-sm btn-light position-absolute top-0 end-0 m-2 rounded-circle"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUpdating}
                aria-label="update profile photo"
                title="Edit"
            >
                <i className="pli-pen-5 fs-5"></i>
            </button>
        </div>
    );
}
