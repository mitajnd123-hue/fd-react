
'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../ui-element/Card';
import FormGroup from '../../ui-element/FormGroup';
import Input from '../../ui-element/Input';
import Button from '../../ui-element/Button';
import { useChangePassword } from '@/hooks/auth/password/useChangePassword';
import { useTranslations } from 'next-intl';

export default function ChangePassword() {   
    const t = useTranslations();
    const { register, handleSubmit, errors } = useChangePassword();
    return (
        <>
            <div className="content__boxed">
                <PageHeader
                    title={t('form.changePasswordTitle')}
                    breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: t('navigation.pages'), url: '#' },
                    { label: t('form.changePasswordTitle'), active: true }
                    ]}
                />

                <div>
                    <Card>
                        <div className="card-body">
                            <h5 className="card-title">
                                <i className="pli-lock-2 fs-5 me-2"></i> {t('form.changePasswordTitle')}
                            </h5>
                            <form className="row g-3" onSubmit={handleSubmit} autoComplete="off">
                                <FormGroup label={t('form.currentPassword')} id="currentPassword" className="col-md-4 mb-3" error={errors.currentPassword?.message}>
                                    <Input
                                        id="currentPassword"
                                        type="password"
                                        placeholder={t('form.currentPassword')}
                                        autoComplete="off"
                                        isInvalid={!!errors.currentPassword}
                                        {...register('currentPassword')}
                                    />
                                </FormGroup>
                                <FormGroup label={t('form.newPassword')} id="newPassword" className="col-md-4 mb-3" error={errors.newPassword?.message}>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        placeholder={t('form.newPassword')}
                                        autoComplete="off"
                                        isInvalid={!!errors.newPassword}
                                        {...register('newPassword')}
                                    />
                                </FormGroup>
                                <FormGroup label={t('form.retypePassword')} id="retypePassword" className="col-md-4 mb-3" error={errors.retypePassword?.message}>
                                    <Input
                                        id="retypePassword"
                                        type="password"
                                        placeholder={t('form.retypePassword')}
                                        autoComplete="off"
                                        isInvalid={!!errors.retypePassword}
                                        {...register('retypePassword')}
                                    />
                                </FormGroup>
                                <div className="col-12">
                                    <Button type="submit" className="btn-primary">{t('form.change')}</Button>
                                </div>
                            </form>
                        </div>
                    </Card>
                </div>
            </div>
        </>
    );
}