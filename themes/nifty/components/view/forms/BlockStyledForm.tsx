'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { blockStyledFormSchema, BlockStyledFormData as FormData } from '@/themes/nifty/utils/validation';
import Input from "../../ui-element/Input";
import Button from "../../ui-element/Button";
import Checkbox from "../../ui-element/Checkbox";
import Select from "../../ui-element/Select";
import FormGroup from "../../ui-element/FormGroup";
import FileInput from "../../ui-element/FileInput";
import React from 'react';
import { useTranslations } from 'next-intl';
import { notification_alert } from '@/utils/notifications';

export default function BlockStyledForm() {
    const t = useTranslations();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(blockStyledFormSchema),
        defaultValues: {
            state: 'Choose...',
            checkMeOut: false,
        }
    });

    const onSubmit = () => {
        notification_alert('success', 'Form submitted successfully!');
    };

    return (
        <form className="row g-3" onSubmit={handleSubmit(onSubmit)}>
            <FormGroup label={t('form.email')} id="inputEmail2" className="col-md-6" error={errors.email?.message}>
                <Input
                    id="inputEmail2"
                    type="email"
                    isInvalid={!!errors.email}
                    autoComplete="off"
                    {...register('email')}
                />
            </FormGroup>

            <FormGroup label={t('form.password')} id="inputPassword2" className="col-md-6" error={errors.password?.message}>
                <Input
                    id="inputPassword2"
                    type="password"
                    isInvalid={!!errors.password}
                    autoComplete="off"
                    {...register('password')}
                />
            </FormGroup>

            <FormGroup label={t('form.address')} id="inputAddress" error={errors.address?.message}>
                <Input
                    id="inputAddress"
                    type="text"
                    placeholder="1234 Main St"
                    isInvalid={!!errors.address}
                    autoComplete="off"
                    {...register('address')}
                />
            </FormGroup>

            <FormGroup label={t('form.address2')} id="inputAddress2" error={errors.address2?.message}>
                <Input
                    id="inputAddress2"
                    type="text"
                    placeholder="Apartment, studio, or floor"
                    isInvalid={!!errors.address2}
                    autoComplete="off"
                    {...register('address2')}
                />
            </FormGroup>

            <FormGroup label={t('form.city')} id="inputCity" className="col-md-6" error={errors.city?.message}>
                <Input
                    id="inputCity"
                    type="text"
                    isInvalid={!!errors.city}
                    autoComplete="off"
                    {...register('city')}
                />
            </FormGroup>

            <FormGroup label={t('form.state')} id="inputState" className="col-md-4" error={errors.state?.message}>
                <Select
                    id="inputState"
                    isInvalid={!!errors.state}
                    autoComplete="off"
                    {...register('state')}
                >
                    <option value="Choose...">{t('form.choose')}</option>
                    <option value="State 1">State 1</option>
                    <option value="State 2">State 2</option>
                    <option value="State 3">State 3</option>
                </Select>
            </FormGroup>

            <FormGroup label={t('form.zip')} id="inputZip" className="col-md-2" error={errors.zip?.message}>
                <Input
                    id="inputZip"
                    type="text"
                    isInvalid={!!errors.zip}
                    autoComplete="off"
                    {...register('zip')}
                />
            </FormGroup>

            <FormGroup label={t('form.profileImage')} id="inputProfileImage" className="col-md-12" error={errors.profileImage?.message as string}>
                <FileInput
                    id="inputProfileImage"
                    isInvalid={!!errors.profileImage}
                    autoComplete="off"
                    {...register('profileImage')}
                />
            </FormGroup>

            <div className="col-12">
                <Checkbox
                    id="gridCheck"
                    label={t('form.checkMeOut')}
                    autoComplete="off"
                    {...register('checkMeOut')}
                />
                {errors.checkMeOut && <div className="invalid-feedback d-block">{errors.checkMeOut.message}</div>}
            </div>

            <div className="col-12">
                <Button type="submit" className="btn-primary">{t('form.submit')}</Button>
            </div>
        </form>
    );
}
