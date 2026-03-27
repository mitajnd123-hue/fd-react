"use client";

import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { ASSET_BASE } from "@/themes/nifty/utils/assets";

export interface ProfileAvatarProps {
    name: string;
    avatarSrc: string;
    isUpdating?: boolean;
    previewSrc?: string | null;
    onPhotoupdated?: () => void | Promise<void>;
    onFileChange?: (event: React.ChangeEvent<HTMLInputElement>, onPhotoupdated?: () => void | Promise<void>) => Promise<void>;
}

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
    const isTempSrc = Boolean(previewSrc) || avatarSrc.startsWith("data:");
    const altText = name?.trim() ? `${name} profile photo` : "Profile photo";
    const fallbackSrc = `${ASSET_BASE}/img/profile-photos/4.png`;

    const [imgSrc, setImgSrc] = useState<string>(resolvedSrc || fallbackSrc);

    useEffect(() => {
        setImgSrc(resolvedSrc || fallbackSrc);
    }, [resolvedSrc]);

    return (
        <div className="position-relative hv-outline-parent hv-outline-inherit">
            <Image
                src={imgSrc}
                alt={altText}
                width={180}
                height={180}
                className={`rounded-circle hv-oc hv-outline ${isUpdating ? "opacity-0" : ""}`}
                unoptimized={isTempSrc}
                onError={() => setImgSrc(fallbackSrc)}
            />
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
