"use client";

import Image from "next/image";
import { useState } from "react";
import ProfileAvatar from "./ProfileAvatar";
import type { ProfileCardProps } from '@/hooks/profile/interface/userProfileInterface';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { useTranslations } from "next-intl";
import { getAvatarColor, getInitials } from '@/hooks/attendance/org/useEmployeeList';



export default function ProfileCard({ employeeData, onPhotoupdated, isPhotoUpdating, photoPreviewSrc, onProfilePhotoChange }: ProfileCardProps) {

    const t = useTranslations();

    const hasReportingManager = Boolean(
        employeeData.reportingManager?.name?.trim()
    );
    const managerImgSrc = employeeData.reportingManager?.avatar || null;
    const [showManagerInitials, setShowManagerInitials] = useState(!managerImgSrc);
    return (
        <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-4">
                <div className="row align-items-center">
                    {/* Profile Image */}
                    <div className="col-auto">
                        <ProfileAvatar
                            name={employeeData.name}
                            avatarSrc={employeeData.avatarSrc}
                            onPhotoupdated={onPhotoupdated}
                            isUpdating={isPhotoUpdating}
                            previewSrc={photoPreviewSrc}
                            onFileChange={onProfilePhotoChange}
                        />
                    </div>

                    {/* Profile Info */}
                    <div className="col">
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <h2 className="mb-0 fw-bold">{employeeData.name}</h2>
                            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill">
                                {employeeData.status}
                            </span>
                        </div>

                        {/* Info Grid */}
                        <div className="row g-3 mt-1">
                            <div className="col-md-4">
                                <div className="d-flex align-items-center gap-2 text-muted">
                                    <i className="pli-suitcase fs-5 text-primary"></i>
                                    <span className="fw-medium">{employeeData.position}</span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="d-flex align-items-center gap-2 text-muted">
                                    <i className="pli-mail fs-5 text-primary"></i>
                                    <span className="fw-medium">{employeeData.email}</span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="d-flex align-items-center gap-2 text-muted">
                                    <i className="pli-map-marker fs-5 text-primary"></i>
                                    <span className="fw-medium">{employeeData.location}</span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="d-flex align-items-center gap-2 text-muted">
                                    <i className="pli-id-card fs-5 text-primary"></i>
                                    <span className="fw-medium">{employeeData.employeeId}</span>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info Row */}
                        <div className="row g-4 mt-3 pt-3 border-top">
                            <div className="col-md-4">
                                <div className="text-muted small mb-1">{t("profile.businessUnit")}</div>
                                <div className="fw-bold">{employeeData.businessUnit}</div>
                            </div>
                            <div className="col-md-4">
                                <div className="text-muted small mb-1">{t("profile.department")}</div>
                                <div className="fw-bold">{employeeData.department}</div>
                            </div>
                            {hasReportingManager && (
                                <div className="col-md-4">
                                    <div className="text-muted small mb-1">{t("profile.reportingManager")}</div>
                                    <div className="d-flex align-items-center gap-2">
                                        {!showManagerInitials && managerImgSrc ? (
                                            <Image
                                                src={managerImgSrc}
                                                alt={employeeData.reportingManager?.name || ""}
                                                width={32}
                                                height={32}
                                                className="rounded-circle"
                                                onError={() => setShowManagerInitials(true)}
                                            />
                                        ) : (
                                            <span
                                                className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white bg-${getAvatarColor(employeeData.reportingManager?.name ?? '')}`}
                                                style={{ width: 32, height: 32, fontSize: '0.75rem' }}
                                            >
                                                {getInitials(employeeData.reportingManager?.name ?? '')}
                                            </span>
                                        )}
                                        <span className="fw-bold">{employeeData.reportingManager?.name}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
