
'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../ui-element/Card';
import FormGroup from '../../ui-element/FormGroup';
import Input from '../../ui-element/Input';
import Button from '../../ui-element/Button';
import { useChangeLockPin } from '@/hooks/auth/lock-pin/useChangeLockPin';
import { useTranslations } from 'next-intl';

export default function ChangeLockPin() {   
    const t = useTranslations();
    const { register, handleSubmit, errors, handleNumericPasswordInput } = useChangeLockPin();

    return (
        <>
            <div className="content__boxed">
                <PageHeader
                    title={t('form.changeLockPinTitle')}
                    breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: t('navigation.pages'), url: '#' },
                    { label: t('form.changeLockPinTitle'), active: true }
                    ]}
                />

                <div>
                    <Card>
                        <div className="card-body">
                            <h5 className="card-title">
                                <i className="pli-lock-2 fs-5 me-2"></i> {t('form.changeLockPinTitle')}
                            </h5>
                            <form className="row g-3" onSubmit={handleSubmit} autoComplete="off">
                                <FormGroup label={t('form.currentPin')} id="currentPin" className="col-md-4 mb-3" error={errors.currentPin?.message}>
                                    <Input
                                        id="currentPin"
                                        type="password"
                                        placeholder={t('form.currentPin')}
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        autoComplete="off"
                                        maxLength={6}
                                        onInput={handleNumericPasswordInput}
                                        isInvalid={!!errors.currentPin}
                                        {...register('currentPin')}
                                    />
                                </FormGroup>
                                <FormGroup label={t('form.newPin')} id="newPin" className="col-md-4 mb-3" error={errors.newPin?.message}>
                                    <Input
                                        id="newPin"
                                        type="password"
                                        placeholder={t('form.newPin')}
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        autoComplete="off"
                                        maxLength={6}
                                        onInput={handleNumericPasswordInput}
                                        isInvalid={!!errors.newPin}
                                        {...register('newPin')}
                                    />
                                </FormGroup>
                                <FormGroup label={t('form.confirmPin')} id="confirmPin" className="col-md-4 mb-3" error={errors.confirmPin?.message}>
                                    <Input
                                        id="confirmPin"
                                        type="password"
                                        placeholder={t('form.confirmPin')}
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        autoComplete="off"
                                        maxLength={6}
                                        onInput={handleNumericPasswordInput}
                                        isInvalid={!!errors.confirmPin}
                                        {...register('confirmPin')}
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