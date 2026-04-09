"use client";

import Card from "../../ui-element/Card";
import Image from "next/image";
import { memo, useState, useEffect } from "react";
import { BirthdaysProps } from "@/hooks/dashboard/interface/dashboardInterface";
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


function Birthdays({
        birthdays,
        upcomingBirthdays,
        birthdaysCardClass,
        isExpandedBirthdays,
        onToggle,
}: BirthdaysProps) {

    const t = useTranslations();
    
    return (
        <Card className={birthdaysCardClass}>
            <div className="card-header border-bottom py-3 px-4">
                <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                        <div className="d-flex align-items-center justify-content-center rounded bg-danger shadow-sm dashboardIcon36">
                            <i className="pli-calendar text-white fs-5"></i>
                        </div>
                        <div>
                            <h5 className="mb-0 fw-bold">{t('dashboard.birthdays.title')}</h5>
                            <small className="text-muted">{t('dashboard.birthdays.celebrateToday')}</small>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <span className="badge text-bg-danger bg-opacity-10 text-danger px-3 py-2 dashboardBadgeFont">{t('common.today')} ({birthdays.length})</span>
                        <button 
                            className="btn btn-sm btn-icon btn-hover rounded-circle p-0 dashboardToggleBtn"
                            type="button"
                            onClick={onToggle}
                            aria-label="Toggle"
                        >
                            <i 
                                className={`pli-arrow-down dashboardToggleIcon ${isExpandedBirthdays ? 'dashboardToggleIconExpanded' : ''}`}
                            ></i>
                        </button>
                    </div>
                </div>
            </div>

            {isExpandedBirthdays && (
                <div className="card-body p-0">
                    <div className={`overflow-auto dashboardListScroll ${upcomingBirthdays.length === 0 ? 'dashboardBlank' : ''}`}>
                        {birthdays.length === 0 ? (
                            <div className="text-center py-5">
                                <div className="mb-3 mx-auto d-flex align-items-center justify-content-center bg-body-secondary rounded-circle dashboardEmptyStateCircle">
                                    <i className="pli-calendar fs-1 text-muted opacity-25"></i>
                                </div>
                                <p className="text-muted small mb-0">{t('dashboard.birthdays.noBirthdays')}</p>
                            </div>
                        ) : (
                            <div>
                                {birthdays.map((person: any) => (
                                    <div 
                                        key={person.id} 
                                        className="px-4 py-3 border-top list-group-item list-group-item-action cursor-pointer"
                                    >
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="position-relative">
                                                <DashboardAvatar
                                                    src={person.profile_picture}
                                                    alt={person.name}
                                                    name={person.name}
                                                    size={50}
                                                    className="rounded-circle img-thumbnail dashboardAvatarLg"
                                                />
                                                <span className="position-absolute bottom-0 end-0 d-flex align-items-center justify-content-center bg-danger border border-light rounded-circle dashboardBirthdayEmoji">
                                                    🎂
                                                </span>
                                            </div>
                                            <div className="flex-grow-1 min-w-0">
                                                <h6 className="mb-1 fw-bold fs-6">
                                                    {person.name}
                                                </h6>
                                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                                    <span className="badge text-bg-danger bg-opacity-10 text-danger dashboardBadgeFont">
                                                        🎉 {t('dashboard.birthdays.happyBirthday')}
                                                    </span>
                                                    
                                                </div>
                                                <small className="text-muted">
                                                    {person.department}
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

            {/* Upcoming Birthdays Section */}
            {isExpandedBirthdays && upcomingBirthdays.length > 0 && (
                <>
                    <div className="px-4 py-3 border-top">
                        <h6 className="mb-3">{t('dashboard.birthdays.upcomingBirthdays')}</h6>
                        <div className="d-flex gap-3 overflow-auto pb-2 dashboardUpcomingRow">
                            {upcomingBirthdays.map((person: any, idx: number) => (
                                <div 
                                    key={person.emp_number || idx}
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
                                        { `${person.emp_firstname} ${person.emp_lastname}`}
                                    </h6>
                                    <small className="text-muted d-block dashboardTextTiny">
                                        {person.formatted_birthday}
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

export default memo(Birthdays);
