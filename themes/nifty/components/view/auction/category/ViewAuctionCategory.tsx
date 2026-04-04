"use client";

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import { useAuctionCategory } from '@/hooks/auction/category/useAuctionCategory';
import PrimaryDetailsCard from './components/PrimaryDetailsCard';
import RecordHistoryCard from './components/RecordHistoryCard';
import InfoAlert from './components/InfoAlert';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

const ViewAuctionCategory: React.FC = () => {
    const router = useRouter();
    const t = useTranslations();
    const ta = useTranslations('auction');
    const { category, isDetailLoading, isGuardChecking, shouldBlockRender, routes, setCategoryContextById } = useAuctionCategory({ mode: 'view' });

    if (isGuardChecking || shouldBlockRender) {
        return (
            <div className="vh-50 d-flex justify-content-center align-items-center"><BallSpinLoading /></div>
        );
    }

    return (
        <div className="pb-5">
            <PageHeader
                title={`${t('common.view')} ${ta('category.auctionCategoryLabel')}`}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: ta('category.title'), url: routes.list },
                    { label: t('common.view'), active: true },
                ]}
            />

            {isDetailLoading ? (
                <div className="vh-50 d-flex justify-content-center align-items-center"><BallSpinLoading /></div>
            ) : category && (
                <div className="container-fluid px-0">
                    
                    <div className="row g-4">
                        {/* --- PRIMARY DETAILS --- */}
                        <div className="col-12 col-xl-8">
                            <Card className="border-0 shadow-sm rounded-4">
                                <PrimaryDetailsCard category={category} />
                                <div className="card-footer bg-transparent border-top p-4 d-flex justify-content-between">
                                    <Link className="btn btn-outline-secondary px-4" href={routes.list}>{t('common.back')}</Link>
                                    <Button className="btn btn-primary px-4 shadow-sm" onClick={() => {
                                        setCategoryContextById(category.id);
                                        router.push(routes.update);
                                    }}>
                                        {t('common.edit')}
                                    </Button>
                                </div>
                            </Card>
                        </div>

                        {/* --- SIDEBAR: TIMELINE & METADATA --- */}
                        <div className="col-12 col-xl-4">
                            <Card className="border-0 shadow-sm rounded-4 mb-4">
                                <RecordHistoryCard createdAt={category.created_at} modifiedAt={category.modified_at} />
                            </Card>
                            <InfoAlert message={`${ta('category.activeForCyclePrefix')} ${category.year} ${ta('category.activeForCycleSuffix')}`} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ViewAuctionCategory;