"use client";

import Card from "../../ui-element/Card";
import Image from "next/image";
import { memo, useState, useEffect } from "react";
import { WorkAnniversariesProps } from "@/hooks/dashboard/interface/dashboardInterface";
import { useTranslations } from "next-intl";
import { getAvatarColor, getInitials } from "@/hooks/attendance/org/useEmployeeList";

function DashboardAvatar({ src, alt, name, size, className }: { src: string; alt: string; name: string; size: number; className?: string }) {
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



function WorkAnniversaries({
        anniversaries,
        upcomingAnniversaries,
        anniversariesCardClass,
        isExpandedAnniversaries,
        onToggle,
}: WorkAnniversariesProps) {

    const t = useTranslations();
    
    // console.log('Rendering WorkAnniversaries with anniversaries:', anniversaries);
    return (
        <Card className={anniversariesCardClass}>
            <div className="card-header border-bottom py-3 px-4">
                <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                        <div className="d-flex align-items-center justify-content-center rounded bg-success shadow-sm dashboardIcon36">
                            <i className="pli-star text-white fs-5"></i>
                        </div>
                        <div>
                            <h5 className="mb-0 fw-bold">{t('dashboard.workAnniversaries.title')}</h5>
                            <small className="text-muted">{t('dashboard.workAnniversaries.milestonesAchieved')}</small>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <span className="badge text-bg-success bg-opacity-10 text-success px-3 py-2 dashboardBadgeFont">{t('common.today')} ({anniversaries.length})</span>
                        <button 
                            className="btn btn-sm btn-icon btn-hover rounded-circle p-0 dashboardToggleBtn" 
                            type="button"
                            onClick={onToggle}
                            aria-label="Toggle"
                        >
                            <i 
                                className={`pli-arrow-down dashboardToggleIcon ${isExpandedAnniversaries ? 'dashboardToggleIconExpanded' : ''}`}
                            ></i>
                        </button>
                    </div>
                </div>
            </div>

            {isExpandedAnniversaries && (
                <div className="card-body p-0">
                    <div className={`overflow-auto dashboardListScroll ${upcomingAnniversaries.length === 0 ? 'dashboardBlank' : ''}`}>
                        {anniversaries.length === 0 ? (
                            <div className="text-center py-5">
                                <div className="mb-3 mx-auto d-flex align-items-center justify-content-center bg-body-secondary rounded-circle dashboardEmptyStateCircle">
                                    <i className="pli-star fs-1 text-muted opacity-25"></i>
                                </div>
                                <p className="text-muted small mb-0">{t('dashboard.workAnniversaries.noAnniversaries')}</p>
                            </div>
                        ) : (
                            <div>
                                {anniversaries.map((person: any) => (
                                    // console.log(person),
                                    <div 
                                        key={person.id} 
                                        className="px-4 py-3 border-top list-group-item list-group-item-action cursor-pointer"
                                    >
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="position-relative">
                                                <DashboardAvatar
                                                    src={person.profile_picture}
                                                    alt={person.name}
                                                    name={person.name || 'Employee'}
                                                    size={50}
                                                    className="rounded-circle img-thumbnail dashboardAvatarLg"
                                                />
                                                {/* <span className="position-absolute bottom-0 end-0 d-flex align-items-center justify-content-center bg-warning text-dark fw-bold border border-light rounded-circle shadow-sm" style={{ width: '24px', height: '24px', fontSize: '10px' }}>
                                                    {person.yearsCompleted}
                                                </span> */}
                                            </div>
                                            <div className="flex-grow-1 min-w-0">
                                                <h6 className="mb-1 fw-bold fs-6">
                                                    {person.name || 'Employee'}
                                                </h6>
                                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                                    <span className="badge text-bg-success bg-opacity-10 text-success dashboardBadgeFont">
                                                        🎉 {person.yearsCompleted} {person.yearsCompleted === 1 ? 'year' : 'years'} {t('common.completed')}
                                                    </span>
                                                </div>
                                                <small className="text-muted d-block mt-1">
                                                    {person.position}
                                                </small>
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

            {/* Upcoming Anniversaries Section */}
            {isExpandedAnniversaries && upcomingAnniversaries.length > 0 && (
                <>
                    <div className="px-4 py-3 border-top">
                        <h6 className="mb-3">{t('dashboard.workAnniversaries.upcomingAnniversaries')}</h6>
                        <div className="d-flex gap-3 overflow-auto pb-2 dashboardUpcomingRow">
                            {upcomingAnniversaries.map((person: any, idx: number) => (
                                <div 
                                    key={idx}
                                    className="text-center dashboardUpcomingItem"
                                >
                                    <div className="mb-2">
                                        <DashboardAvatar
                                            src={person.profile_picture}
                                            alt={`${person.emp_firstname} ${person.emp_lastname}`}
                                            name={`${person.emp_firstname} ${person.emp_lastname}`}
                                            size={50}
                                            className="rounded-circle img-thumbnail dashboardAvatarSm"
                                        />
                                    </div>
                                    <h6 className="fs-7 dashboardNameTiny">
                                        {`${person.emp_firstname} ${person.emp_lastname}` || 'Employee'}
                                    </h6>
                                    <small className="text-muted d-block dashboardTextTiny">
                                        {person.formatted_anniversary}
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

export default memo(WorkAnniversaries);
