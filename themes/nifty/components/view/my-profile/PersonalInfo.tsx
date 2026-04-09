'use client';

import type { PersonalInfoProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';
import NationalitySelect from '@/themes/nifty/components/common/NationalitySelect';
import FormGroup from '../../ui-element/FormGroup';
import Input from '../../ui-element/Input';
import DetailItem from '../../ui-element/DetailItem';
import { usePersonalInfoForm, genderOptions, maritalOptions, getGenderLabel } from '@/hooks/profile/useUpdatePersonalInfo';

export default function PersonalInfo({ data, onSaved }: PersonalInfoProps) {
    const t = useTranslations();
    const {
        isEditing,
        isSaving,
        formData,
        validationErrors,
        setFormData,
        handleInputChange,
        handleEdit,
        handleCancel,
        handleSave,
    } = usePersonalInfoForm({ data, onSaved });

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
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCancel} disabled={isSaving}>
                                    Cancel
                                </button>
                                <button type="button" className="btn btn-sm btn-primary" onClick={handleSave} disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save'}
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
                            <FormGroup label={t('profile.menu.profileData.personalInformation.firstName')} id="firstName" className="col-md-6 mb-3" error={validationErrors.firstName}>
                                <Input
                                    id="firstName"
                                    type="text"
                                    value={formData.firstName}
                                    onChange={handleInputChange('firstName')}
                                    isInvalid={!!validationErrors.firstName}
                                />
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.middleName')} id="middleName" className="col-md-6 mb-3" error={validationErrors.middleName}>
                                <Input
                                    id="middleName"
                                    type="text"
                                    value={formData.middleName}
                                    onChange={handleInputChange('middleName')}
                                    isInvalid={!!validationErrors.middleName}
                                />
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.lastName')} id="lastName" className="col-md-6 mb-3" error={validationErrors.lastName}>
                                <Input
                                    id="lastName"
                                    type="text"
                                    value={formData.lastName}
                                    onChange={handleInputChange('lastName')}
                                    isInvalid={!!validationErrors.lastName}
                                />
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.dateOfBirth')} id="dateOfBirth" className="col-md-6 mb-3" error={validationErrors.dateOfBirth}>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={formData.dateOfBirth}
                                    onChange={handleInputChange('dateOfBirth')}
                                    isInvalid={!!validationErrors.dateOfBirth}
                                />
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.gender')} id="gender" className="col-md-6 mb-3" error={validationErrors.gender}>
                                <select
                                    id="gender"
                                    className={`form-select form-select-sm ${validationErrors.gender ? 'is-invalid' : ''}`}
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
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.maritalStatus')} id="maritalStatus" className="col-md-6 mb-3" error={validationErrors.maritalStatus}>
                                <select
                                    id="maritalStatus"
                                    className={`form-select form-select-sm ${validationErrors.maritalStatus ? 'is-invalid' : ''}`}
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
                            </FormGroup>
                            <FormGroup label={t('profile.menu.profileData.personalInformation.nationality')} id="nationality" className="col-md-6 mb-3" error={validationErrors.nationality}>
                                <NationalitySelect
                                    value={formData.countryCode}
                                    onChange={(value) =>
                                        setFormData((prev) => ({ ...prev, countryCode: value }))
                                    }
                                    placeholder="Select nationality"
                                    searchPlaceholder="Search nationality..."
                                    maxHeight={220}
                                    countryList={data.countryList}
                                />
                            </FormGroup>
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
