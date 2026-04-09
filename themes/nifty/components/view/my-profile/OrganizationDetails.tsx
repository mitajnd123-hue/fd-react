"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Button from "../../ui-element/Button";
import { getAvatarColor, getInitials } from '@/hooks/attendance/org/useEmployeeList';
import type { OrganizationDetailsProps,ProfileManagerInfo } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from "next-intl";




const DetailItem = ({ label, value, icon, className = "col-md-6" }: { label: string; value: string | number; icon?: string; className?: string }) => (
    <div className={className}>
        <div className="d-flex align-items-start gap-3">
            {icon && (
                <div className="flex-shrink-0 mt-1">
                    <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                        <i className={`${icon} fs-5`}></i>
                    </div>
                </div>
            )}
            <div>
                <div className="text-muted small mb-1">{label}</div>
                <div className="fw-semibold text-break">{value}</div>
            </div>
        </div>
    </div>
);

const ManagerCard = ({ title, manager }: { title: string; manager: ProfileManagerInfo }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const [showInitials, setShowInitials] = useState(!manager.avatar);

    const t = useTranslations();

    useEffect(() => {
        setShowInitials(!manager.avatar);
    }, [manager.avatar]);

    // Close dropdown when user scrolls
    useEffect(() => {
        if (!showDropdown) return;

        const handleScroll = () => {
            setShowDropdown(false);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [showDropdown]);

    const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        const dropdownWidth = 450;
        const dropdownHeight = 350; // approximate height

        // Calculate position
        let top = rect.bottom + 2;
        let left = rect.right - dropdownWidth;

        // Check if dropdown would go off bottom of screen
        if (top + dropdownHeight > window.innerHeight) {
            top = rect.top - dropdownHeight - 2; // Show above button instead
        }

        // Check if dropdown would go off left of screen
        if (left < 0) {
            left = 5; // Minimum margin from left
        }

        setDropdownPosition({ top, left });
        setShowDropdown(!showDropdown);
    };

    

    return (
        <>
            <div className="col-12">
                <div className="card border-0" style={{ minHeight: 'auto' }}>
                    <div className="card-body p-3">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <div className="text-muted small mb-2 text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>{title}</div>
                                <div className="d-flex align-items-center gap-3">
                                    {!showInitials && manager.avatar ? (
                                        <Image
                                            src={manager.avatar}
                                            alt={manager.name}
                                            width={42}
                                            height={42}
                                            className="rounded-circle shadow-sm"
                                            onError={() => setShowInitials(true)}
                                        />
                                    ) : (
                                        <span
                                            className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white shadow-sm bg-${getAvatarColor(manager.name ?? '')}`}
                                            style={{ width: 42, height: 42, fontSize: '0.85rem', flexShrink: 0 }}
                                        >
                                            {getInitials(manager.name ?? '')}
                                        </span>
                                    )}
                                    <div>
                                        <div className="fw-bold">{manager.name}</div>
                                        <div className="small text-muted">{manager.jobTitle || 'N/A'}</div>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="btn-icon btn-sm btn-outline-secondary rounded-circle shadow-sm"
                                type="button"
                                onClick={handleButtonClick}
                                title={t("common.viewDetails")}
                            >
                                <i className="pli-dot-horizontal fs-5"></i>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Fixed Dropdown */}
            {showDropdown && (
                <>
                    {/* Invisible backdrop to close dropdown */}
                    <div
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 1040
                        }}
                        onClick={() => setShowDropdown(false)}
                    />

                    {/* Dropdown menu with fixed positioning */}
                    <div
                        className="card shadow-lg border-0"
                        style={{
                            position: 'fixed',
                            top: `${dropdownPosition.top}px`,
                            left: `${dropdownPosition.left}px`,
                            width: '450px',
                            zIndex: 1050,
                            maxHeight: '80vh',
                            overflowY: 'auto'
                        }}
                    >
                        <div className="card-body p-4">
                            <div className="d-flex align-items-start gap-3 mb-4 border-bottom pb-3">
                                {!showInitials && manager.avatar ? (
                                    <Image
                                        src={manager.avatar}
                                        alt={manager.name}
                                        width={56}
                                        height={56}
                                        className="rounded-circle shadow-sm"
                                        onError={() => setShowInitials(true)}
                                    />
                                ) : (
                                    <span
                                        className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white shadow-sm bg-${getAvatarColor(manager.name ?? '')}`}
                                        style={{ width: 56, height: 56, fontSize: '1rem', flexShrink: 0 }}
                                    >
                                        {getInitials(manager.name ?? '')}
                                    </span>
                                )}
                                <div className="flex-grow-1">
                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                        <h6 className="mb-0 fw-bold fs-5">{manager.name}</h6>
                                        <span className="badge bg-warning text-dark px-2 py-1 rounded-pill shadow-sm">
                                            {manager.status}
                                        </span>
                                    </div>
                                    <div className="text-primary fw-medium">
                                        {manager.jobTitle || "N/A"}
                                    </div>
                                </div>
                            </div>

                            <div className="row g-4">
                                <DetailItem className="col-12" label={t("profile.menu.job.organization.reportingStructure.businessUnit")} value={manager.businessUnit || "N/A"} icon="pli-building" />
                                <DetailItem className="col-6" label={t("profile.menu.job.organization.reportingStructure.email")} value={manager.email || "N/A"} icon="pli-mail-send" />
                                <DetailItem className="col-6" label={t("profile.menu.job.organization.reportingStructure.location")} value={manager.location || "N/A"} icon="pli-map-marker" />
                                <DetailItem className="col-6" label={t("profile.menu.job.organization.reportingStructure.department")} value={manager.department || "N/A"} icon="pli-conference" />
                                <DetailItem className="col-6" label={t("profile.menu.job.organization.reportingStructure.secondaryJobTitle")} value={manager.secondaryJobTitle || "N/A"} icon="pli-suitcase" />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
};

export default function OrganizationDetails({ orgData }: OrganizationDetailsProps) {
    const hasReportingManager = Boolean(
        orgData.directReportingManager?.name?.trim()
    );

    const t = useTranslations();
    
    return (
        <div className="card shadow-sm border-0">
            <div className="card-body px-4 pt-4 pb-2">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-building fs-4"></i>
                    </span>
                    {t("profile.menu.job.organization.title")}
                </h5>

                <div className="row g-4 mb-3">
                    <DetailItem label={t("profile.menu.job.organization.businessUnit")} value={orgData.businessUnit} icon="pli-building" />
                    <DetailItem label={t("profile.menu.job.organization.department")} value={orgData.department} icon="pli-conference" />
                    <DetailItem label={t("profile.menu.job.organization.location")} value={orgData.location} icon="pli-map-marker" />
                    <DetailItem label={t("profile.menu.job.organization.costCenter")} value={orgData.costCenter} icon="pli-money-bag" />
                    <DetailItem label={t("profile.menu.job.organization.legalEntity")} value={orgData.legalEntity} icon="pli-receipt-4" />
                    <DetailItem label={t("profile.menu.job.organization.directReports")} value={orgData.directReports} icon="pli-male" />
                    <div className="col-12">
                        <div className="d-flex align-items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                                <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                                    <i className="pli-network fs-5"></i>
                                </div>
                            </div>
                            <div>
                                <div className="text-muted small mb-1">{t("profile.menu.job.organization.dottedLineManager")}</div>
                                <div className="fw-semibold">{orgData.dottedLineManager || 'None'}</div>
                            </div>
                        </div>
                    </div>
                </div>
            {hasReportingManager && (
                <div className="border-top pt-3 pb-0">
                    <h6 className="fw-bold mb-3">Reporting Structure</h6>
                    <div className="row g-3">
                        <ManagerCard title="Reporting To" manager={orgData.directReportingManager} />
                        <ManagerCard title="Manager Of Manager" manager={orgData.indirectReportingManager} />
                    </div>
                </div>
            )}
            </div>
        </div>
    );
}
