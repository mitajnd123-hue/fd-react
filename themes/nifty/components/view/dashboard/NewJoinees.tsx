"use client";

import Card from "../../ui-element/Card";
import Image from "next/image";
import { memo, useState, useEffect } from "react";
import { NewJoineesProps } from "@/hooks/dashboard/interface/dashboardInterface";
import { useTranslations } from "next-intl";
import { getAvatarColor, getInitials } from "@/hooks/attendance/org/useEmployeeList";

function DashboardAvatar({ src, alt, name, size, className }: { src: string; alt: string; name: string; size: number; className?: string; }) {
    const [imgSrc, setImgSrc] = useState(src);
    const [showInitials, setShowInitials] = useState(!src);

    useEffect(() => {
        if (src) {
            setImgSrc(src);
            setShowInitials(false);
        } else {
            setShowInitials(true);
        }
    }, [src]);

    if (showInitials) {
        return (
            <span
                className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white bg-${getAvatarColor(name)} ${className ?? ''}`}
                style={{ width: size, height: size, fontSize: size * 0.35 }}
            >
                {getInitials(name)}
            </span>
        );
    }

    return (
        <Image
            src={imgSrc}
            alt={alt}
            width={size}
            height={size}
            className={className}
            onError={() => setShowInitials(true)}
        />
    );
}

function NewJoinees({
        employees,
        recentJoinees,
        newJoineesCardClass,
        isExpandedNewJoinees,
        onToggle,
}: NewJoineesProps) {

    const t = useTranslations();
    
    return (
        <Card className={newJoineesCardClass}>
            <div className="card-header border-bottom py-3 px-4">
                <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                        <div className="d-flex align-items-center justify-content-center rounded bg-primary shadow-sm dashboardIcon36">
                            <i className="pli-male text-white fs-5"></i>
                        </div>
                        <div>
                            <h5 className="mb-0 fw-bold">{t('dashboard.newJoinees.title')}</h5>
                            <small className="text-muted">{t('dashboard.newJoinees.recentAdditions')}</small>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <span className="badge text-bg-primary bg-opacity-10 text-primary px-3 py-2 dashboardBadgeFont">{t('common.today')} ({employees.length})</span>
                        <button 
                            className="btn btn-sm btn-icon btn-hover rounded-circle p-0 dashboardToggleBtn" 
                            type="button" 
                            onClick={onToggle}
                            aria-label="Toggle"
                        >
                            <i 
                                className={`pli-arrow-down dashboardToggleIcon ${isExpandedNewJoinees ? 'dashboardToggleIconExpanded' : ''}`}
                            ></i>
                        </button>
                    </div>
                </div>
            </div>

            {isExpandedNewJoinees && (
                <div className="card-body p-0">
                    <div className={`overflow-auto dashboardListScroll ${recentJoinees.length === 0 ? 'dashboardBlank' : ''}`}>
                        {employees.length === 0 ? (
                            <div className="text-center py-5">
                                <div className="mb-3 mx-auto d-flex align-items-center justify-content-center bg-body-secondary rounded-circle dashboardEmptyStateCircle">
                                    <i className="pli-male fs-1 text-muted opacity-25"></i>
                                </div>
                                <p className="text-muted small mb-0">{t('dashboard.newJoinees.noNewJoinees')}</p>
                            </div>
                        ) : (
                            <div>
                                {employees.map((employee: any, index: number) => (
                                    <div 
                                        key={employee.id} 
                                        className="px-4 py-3 border-top list-group-item list-group-item-action cursor-pointer"
                                    >
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="position-relative">
                                                <DashboardAvatar
                                                    src={employee.profile_picture}
                                                    alt={employee.name}
                                                    name={employee.name}
                                                    size={50}
                                                    className="rounded-circle img-thumbnail dashboardAvatarLg"
                                                />
                                                <span className="position-absolute bottom-0 end-0 p-1 bg-success border border-light rounded-circle">
                                                    <span className="visually-hidden">Online</span>
                                                </span>
                                            </div>
                                            <div className="flex-grow-1 min-w-0">
                                                <h6 className="mb-1 fw-bold fs-6">
                                                    {employee.name}
                                                </h6>
                                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                                    <span className="badge bg-body-secondary text-body dashboardBadgeFont">
                                                        {employee.position}
                                                    </span>
                                                    <small className="text-muted">
                                                        <i className="pli-calendar me-1"></i>
                                                        Joined {new Date(employee.joinDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    </small>
                                                </div>
                                            </div>
                                            <div>
                                                <i className="pli-arrow-right text-muted opacity-50"></i>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Recent Joinees Section */}
            {isExpandedNewJoinees && recentJoinees.length > 0 && (
                <>
                    <div className="px-4 py-3 border-top">
                        <h6 className="mb-3">{t('dashboard.newJoinees.recentJoinees')}</h6>
                        <div className="d-flex gap-3 overflow-auto pb-2 dashboardUpcomingRow">
                            {recentJoinees.map((person: any, idx: number) => (
                                <div 
                                    key={idx}
                                    className="text-center dashboardUpcomingItem"
                                >
                                    <div className="mb-2">
                                        <DashboardAvatar
                                            src={person.profile_picture}
                                            alt={person.full_name || `${person.emp_firstname} ${person.emp_lastname}`}
                                            name={person.full_name || `${person.emp_firstname} ${person.emp_lastname}`}
                                            size={50}
                                            className="rounded-circle img-thumbnail dashboardAvatarSm"
                                        />
                                    </div>
                                    <h6 className="fs-7 dashboardNameTiny">
                                        {person.full_name || `${person.emp_firstname} ${person.emp_lastname}`}
                                    </h6>
                                    <small className="text-muted d-block dashboardTextTiny">
                                        {person.join_date}
                                    </small>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </Card>
    );
}

export default memo(NewJoinees);
