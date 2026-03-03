'use client';

import React from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import BlockStyledForm from "./BlockStyledForm";
import Card from "../../ui-element/Card";
import { useTranslations } from 'next-intl';

export default function GeneralForm() {
    const t = useTranslations();

    return (
        <div className="content__boxed">
            <PageHeader
                title={t('form.generalFormsTitle')}
                breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: t('navigation.pages'), url: '#' },
                    { label: t('form.generalFormsTitle'), active: true }
                ]}
            />

            <Card>
                <div className="card-body">
                    <h5 className="card-title">{t('form.blockStyledTitle')}</h5>
                    <BlockStyledForm />
                </div>
            </Card>
        </div>
    );
}
