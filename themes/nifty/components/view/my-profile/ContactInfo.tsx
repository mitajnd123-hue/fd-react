'use client';

import type { ContactInfoProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';
import NationalitySelect from '@/themes/nifty/components/common/NationalitySelect';
import FormGroup from '../../ui-element/FormGroup';
import Input from '../../ui-element/Input';
import DetailItem from '../../ui-element/DetailItem';
import { useContactInfoForm } from '@/hooks/profile/useUpdateContactInfo';

export default function ContactInfo({ data, onSaved }: ContactInfoProps) {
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
    } = useContactInfoForm({ data, onSaved });
    
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <div className="d-flex align-items-center gap-2 mb-4 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-phone fs-4"></i>
                    </span>
                    <h5 className="card-title fw-bold mb-0">{t("profile.menu.profileData.contactInformation.title")}</h5>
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
                            <FormGroup label={t("profile.menu.profileData.contactInformation.personalEmail")} id="personalEmail" className="col-md-6 mb-3" error={validationErrors.personalEmail}>
                                <Input
                                    id="personalEmail"
                                    type="email"
                                    value={formData.personalEmail}
                                    onChange={handleInputChange('personalEmail')}
                                    isInvalid={!!validationErrors.personalEmail}
                                />
                            </FormGroup>
                            <FormGroup label={t("profile.menu.profileData.contactInformation.phoneNumber")} id="phone" className="col-md-6 mb-3" error={validationErrors.phone}>
                                <Input
                                    id="phone"
                                    type="text"
                                    value={formData.phone}
                                    onChange={handleInputChange('phone')}
                                    isInvalid={!!validationErrors.phone}
                                />
                            </FormGroup>
                            <FormGroup label={t("profile.menu.profileData.contactInformation.emergencyContact")} id="emergencyContact" className="col-md-6 mb-3" error={validationErrors.emergencyContact}>
                                <Input
                                    id="emergencyContact"
                                    type="text"
                                    value={formData.emergencyContact}
                                    onChange={handleInputChange('emergencyContact')}
                                    isInvalid={!!validationErrors.emergencyContact}
                                />
                            </FormGroup>
                            <FormGroup label="Street Address 1" id="streetAddress1" className="col-md-6 mb-3" error={validationErrors.streetAddress1}>
                                <Input
                                    id="streetAddress1"
                                    type="text"
                                    value={formData.streetAddress1}
                                    onChange={handleInputChange('streetAddress1')}
                                    isInvalid={!!validationErrors.streetAddress1}
                                />
                            </FormGroup>
                            <FormGroup label="Street Address 2" id="streetAddress2" className="col-md-6 mb-3" error={validationErrors.streetAddress2}>
                                <Input
                                    id="streetAddress2"
                                    type="text"
                                    value={formData.streetAddress2}
                                    onChange={handleInputChange('streetAddress2')}
                                    isInvalid={!!validationErrors.streetAddress2}
                                />
                            </FormGroup>
                            <FormGroup label="City" id="city" className="col-md-6 mb-3" error={validationErrors.city}>
                                <Input
                                    id="city"
                                    type="text"
                                    value={formData.city}
                                    onChange={handleInputChange('city')}
                                    isInvalid={!!validationErrors.city}
                                />
                            </FormGroup>
                            <FormGroup label="Zip / Postal Code" id="postalCode" className="col-md-6 mb-3" error={validationErrors.postalCode}>
                                <Input
                                    id="postalCode"
                                    type="text"
                                    value={formData.postalCode}
                                    onChange={handleInputChange('postalCode')}
                                    isInvalid={!!validationErrors.postalCode}
                                />
                            </FormGroup>
                            <FormGroup label="Country" id="country" className="col-md-6 mb-3" error={validationErrors.country}>
                                <NationalitySelect
                                    value={formData.countryCode || ''}
                                    onChange={(value) => setFormData((prev) => ({ ...prev, countryCode: value }))}
                                    placeholder="Select country"
                                    searchPlaceholder="Search country..."
                                    maxHeight={220}
                                    isInvalid={!!validationErrors.countryCode}
                                    countryList={data.countryList || []}
                                />
                            </FormGroup>
                            <FormGroup label="Current Address" id="currentAddress" className="col-md-12 mb-3" error={validationErrors.currentAddress}>
                                <div className="border rounded p-3 bg-light">
                                    <small className="text-muted d-block mb-2">Preview:</small>
                                    <div className="text-break" style={{ whiteSpace: 'pre-wrap' }}>
                                        {formData.currentAddress || 'Address will appear here...'}
                                    </div>
                                </div>
                            </FormGroup>
                        </>
                    ) : (
                        <>
                            <DetailItem label={t("profile.menu.profileData.contactInformation.personalEmail")} value={data.personalEmail} icon="pli-mail" />
                            <DetailItem label={t("profile.menu.profileData.contactInformation.phoneNumber")} value={data.phone} icon="pli-phone" />
                            <DetailItem
                                label={t("profile.menu.profileData.contactInformation.emergencyContact")}
                                value={data.emergencyContact}
                                icon="pli-bell"
                            />
                            <DetailItem label="Current Address" value={data.currentAddress} icon="pli-home" />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
