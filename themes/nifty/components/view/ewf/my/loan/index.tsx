'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import { useTranslations } from 'next-intl';
import EwfTabNavigation from '../TabNavigation';
import LoanContent from './LoanContent';
import withQueryProvider from '@/app/providers/withQueryProvider';

function LoanPage() {
    const t = useTranslations();
    const router = useRouter();

    return (
        <>
            <PageHeader
                title={`${t('ewf.my')} ${t('ewf.loan')}`}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.title'), active: true },
                    { label: t('followBack.ewf'), active: true },
                    { label: t('ewf.my') + ' ' + t('ewf.loan'), active: true },
                ]}
            />
            <EwfTabNavigation
                activeTab="loan"
                setActiveTab={(tab) => {
                    if (tab === 'dashboard') {
                        router.push('/ewf/my/index');
                    }
                }}
            />

            <LoanContent />
        </>
    );
}

export default withQueryProvider(LoanPage);
