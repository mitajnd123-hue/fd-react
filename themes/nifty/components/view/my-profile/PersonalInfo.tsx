'use client';

import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import type { PersonalInfoProps, ProfilePersonalInfo } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';

const genderOptions = [
    { value: '1', label: 'Male' },
    { value: '2', label: 'Female' },
    { value: '3', label: 'Other' },
];

const maritalOptions = [
    { value: 'Single', label: 'Single' },
    { value: 'Married', label: 'Married' },
];

const DetailItem = ({ label, value, icon, className = 'col-md-6' }: { label: string; value: string | number; icon?: string; className?: string }) => (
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

const EditableItem = ({ label, icon, children, className = 'col-md-6' }: { label: string; icon?: string; children: ReactNode; className?: string }) => (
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
                {children}
            </div>
        </div>
    </div>
);

const normalizeGenderValue = (value: string) => {
    if (value === '1' || value.toLowerCase() === 'male') return '1';
    if (value === '2' || value.toLowerCase() === 'female') return '2';
    if (value === '3' || value.toLowerCase() === 'other') return '3';
    return value;
};

const getGenderLabel = (value: string) => genderOptions.find((option) => option.value === value)?.label || value || 'N/A';

export default function PersonalInfo({ data }: PersonalInfoProps) {
    const t = useTranslations();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<ProfilePersonalInfo>({
        ...data,
        gender: normalizeGenderValue(data.gender),
        dateOfBirth: data.dateOfBirth === 'N/A' ? '' : data.dateOfBirth,
        nationality: data.nationality === 'N/A' ? '' : data.nationality,
    });

    useEffect(() => {
        setFormData({
            ...data,
            gender: normalizeGenderValue(data.gender),
            dateOfBirth: data.dateOfBirth === 'N/A' ? '' : data.dateOfBirth,
            nationality: data.nationality === 'N/A' ? '' : data.nationality,
        });
    }, [data]);

    const handleInputChange = (key: keyof ProfilePersonalInfo) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData((prev) => ({ ...prev, [key]: event.target.value }));
    };

    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => {
        setFormData({
            ...data,
            gender: normalizeGenderValue(data.gender),
            dateOfBirth: data.dateOfBirth === 'N/A' ? '' : data.dateOfBirth,
            nationality: data.nationality === 'N/A' ? '' : data.nationality,
        });
        setIsEditing(false);
    };

    const handleSave = () => {
        setIsEditing(false);
    };

    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <div className="d-flex align-items-center gap-2 mb-4 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-male fs-4"></i>
                    </span>
                    <h5 className="card-title fw-bold mb-0">{t('profile.menu.profileData.personalInformation.title')}</h5>
                    <div className="ms-auto d-flex gap-2">
                        {isEditing ? (
                            <>
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCancel}>
                                    Cancel
                                </button>
                                <button type="button" className="btn btn-sm btn-primary" onClick={handleSave}>
                                    Save
                                </button>
                            </>
                        ) : (
                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleEdit}>
                                Edit
                            </button>
                        )}
                    </div>
                </div>

                <div className="row g-4">
                    {isEditing ? (
                        <>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.firstName')} icon="pli-calendar-4">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={formData.firstName}
                                    onChange={handleInputChange('firstName')}
                                />
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.middleName')} icon="pli-calendar-4">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={formData.middleName}
                                    onChange={handleInputChange('middleName')}
                                />
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.lastName')} icon="pli-calendar-4">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={formData.lastName}
                                    onChange={handleInputChange('lastName')}
                                />
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.displayName')} icon="pli-calendar-4">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={formData.displayName}
                                    onChange={handleInputChange('displayName')}
                                />
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.dateOfBirth')} icon="pli-calendar-4">
                                <input
                                    type="date"
                                    className="form-control form-control-sm"
                                    value={formData.dateOfBirth}
                                    onChange={handleInputChange('dateOfBirth')}
                                />
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.gender')} icon="pli-male">
                                <select
                                    className="form-select form-select-sm"
                                    value={formData.gender}
                                    onChange={handleInputChange('gender')}
                                >
                                    <option value="">Select gender</option>
                                    {genderOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.maritalStatus')} icon="pli-heart-2">
                                <select
                                    className="form-select form-select-sm"
                                    value={formData.maritalStatus}
                                    onChange={handleInputChange('maritalStatus')}
                                >
                                    <option value="">Select status</option>
                                    {maritalOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </EditableItem>
                            <EditableItem label={t('profile.menu.profileData.personalInformation.nationality')} icon="pli-flag-2">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={formData.nationality}
                                    onChange={handleInputChange('nationality')}
                                />
                            </EditableItem>
                        </>
                    ) : (
                        <>
                            <DetailItem label={t('profile.menu.profileData.personalInformation.firstName')} value={data.firstName} icon="pli-calendar-4" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.middleName')} value={data.middleName} icon="pli-calendar-4" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.lastName')} value={data.lastName} icon="pli-calendar-4" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.displayName')} value={data.displayName} icon="pli-calendar-4" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.dateOfBirth')} value={data.dateOfBirth} icon="pli-calendar-4" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.gender')} value={getGenderLabel(data.gender)} icon="pli-male" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.maritalStatus')} value={data.maritalStatus} icon="pli-heart-2" />
                            <DetailItem label={t('profile.menu.profileData.personalInformation.nationality')} value={data.nationality} icon="pli-flag-2" />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
