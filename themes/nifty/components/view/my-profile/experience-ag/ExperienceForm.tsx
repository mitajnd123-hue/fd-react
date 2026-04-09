'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import type { ExperienceFormPayload } from '@/hooks/profile/experience/useExperienceMutations';
import FormGroup from '../../../ui-element/FormGroup';
import Input from '../../../ui-element/Input';

interface ExperienceFormProps {
    isEditing: boolean;
    formData: ExperienceFormPayload;
    formErrors: Partial<Record<keyof ExperienceFormPayload, string>>;
    formServerError: string | null;
    isMutating: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onChange: (field: keyof ExperienceFormPayload, value: string) => void;
    onCancel: () => void;
}

const ExperienceForm: React.FC<ExperienceFormProps> = ({
    isEditing,
    formData,
    formErrors,
    formServerError,
    isMutating,
    onSubmit,
    onChange,
    onCancel,
}) => {
    const t = useTranslations('profile.menu.job.previousJobExperience.form');

    return (
        <div className="card border mb-3 shadow-none">
            <div className="card-header bg-transparent border-bottom py-3 d-flex align-items-center gap-2">
                <i className={`${isEditing ? 'pli-pencil' : 'pli-add'} fs-5 text-primary`}></i>
                <h6 className="mb-0 fw-semibold">
                    {isEditing ? t('editTitle') : t('addTitle')}
                </h6>
            </div>
            <div className="card-body p-4">
                {formServerError && (
                    <div className="alert alert-danger py-2 mb-3">{formServerError}</div>
                )}
                <form onSubmit={onSubmit} noValidate>
                    <div className="row g-3">
                        <FormGroup
                            label={t('companyName')}
                            id="eexp_employer"
                            className="col-md-4"
                            error={formErrors.eexp_employer}
                        >
                            <Input
                                id="eexp_employer"
                                type="text"
                                value={formData.eexp_employer}
                                onChange={e => onChange('eexp_employer', e.target.value)}
                                placeholder={t('companyNamePlaceholder')}
                                maxLength={100}
                                isInvalid={!!formErrors.eexp_employer}
                            />
                        </FormGroup>

                        <FormGroup
                            label={t('jobTitle')}
                            id="eexp_jobtit"
                            className="col-md-4"
                            error={formErrors.eexp_jobtit}
                        >
                            <Input
                                id="eexp_jobtit"
                                type="text"
                                value={formData.eexp_jobtit}
                                onChange={e => onChange('eexp_jobtit', e.target.value)}
                                placeholder={t('jobTitlePlaceholder')}
                                maxLength={100}
                                isInvalid={!!formErrors.eexp_jobtit}
                            />
                        </FormGroup>

                        <FormGroup
                            label={t('dateOfJoining')}
                            id="eexp_from_date"
                            className="col-md-4"
                            error={formErrors.eexp_from_date}
                        >
                            <Input
                                id="eexp_from_date"
                                type="date"
                                value={formData.eexp_from_date}
                                onChange={e => onChange('eexp_from_date', e.target.value)}
                                isInvalid={!!formErrors.eexp_from_date}
                            />
                        </FormGroup>

                        <FormGroup
                            label={t('dateOfRelieving')}
                            id="eexp_to_date"
                            className="col-md-4"
                            error={formErrors.eexp_to_date}
                        >
                            <Input
                                id="eexp_to_date"
                                type="date"
                                value={formData.eexp_to_date}
                                onChange={e => onChange('eexp_to_date', e.target.value)}
                                isInvalid={!!formErrors.eexp_to_date}
                            />
                        </FormGroup>

                        <FormGroup
                            label={t('description')}
                            id="eexp_comments"
                            className="col-md-8"
                            error={formErrors.eexp_comments}
                        >
                            <Input
                                id="eexp_comments"
                                type="text"
                                value={formData.eexp_comments || ''}
                                onChange={e => onChange('eexp_comments', e.target.value)}
                                placeholder={t('descriptionPlaceholder')}
                                maxLength={200}
                                isInvalid={!!formErrors.eexp_comments}
                            />
                        </FormGroup>
                    </div>

                    <div className="d-flex gap-2 mt-4">
                        <button
                            type="submit"
                            className="btn btn-primary btn-sm"
                            disabled={isMutating}
                        >
                            {isMutating
                                ? (isEditing ? t('saving') : t('adding'))
                                : (isEditing ? t('saveButton') : t('addButton'))
                            }
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={onCancel}
                            disabled={isMutating}
                        >
                            {t('cancel')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExperienceForm;
