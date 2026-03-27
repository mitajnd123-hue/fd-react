"use client";

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import GeneralInfoForm from './components/GeneralInfoForm';
import BiddingRulesForm from './components/BiddingRulesForm';
import PlayersLimitsCard from './components/PlayersLimitsCard';
import ActionSidebar from './components/ActionSidebar';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import { useAuctionCategory } from '@/hooks/auction/category/useAuctionCategory';
import { useRouter } from 'next/navigation';

const CreateAuctionCategory: React.FC = () => {
  const router = useRouter();
  const {
    years,
    auctions,
    isDetailLoading,
    isCreating,
    form,
    canSubmit,
    setFormField,
    touchField,
    getValidationErrors,
    submitCreate,
    routes,
  } = useAuctionCategory({ mode: 'create' });

  const handleCreate = async () => {
    try {
      await submitCreate();
      router.push(routes.list);
    } catch {
      // Notification is already handled by hook mutation/validation.
    }
  };

  if (isDetailLoading) {
    return (
      <div className="vh-100 d-flex flex-column justify-content-center align-items-center bg-light">
        <BallSpinLoading />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Create Auction Category"
        breadcrumbs={[
          { label: <i className="pli-home" />, url: '/' },
          { label: 'Auction Categories', url: routes.list },
          { label: 'Create', active: true },
        ]}
      />

      <div className="row g-4 pb-0 px-0 mt-1">
        {/* LEFT COLUMN: Configuration Forms */}
        <div className="col-lg-8">
          <div className="d-flex flex-column gap-4">
            {/* SECTION: General Information */}
              <Card className="border-0 shadow-sm rounded-4">
                <div className="card-header bg-transparent border-0 pt-4 px-4">
                  <div className="d-flex align-items-center">
                    <div className="flex-shrink-0 rounded-3 bg-primary bg-opacity-10 text-primary p-2 d-flex">
                      <i className="pli-gear fs-4"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h5 className="mb-0 fw-bold">General Information</h5>
                      <small className="text-muted small">Primary identity and period</small>
                    </div>
                  </div>
                </div>
                <GeneralInfoForm
                  form={form}
                  years={years}
                  auctions={auctions}
                  setFormField={setFormField}
                  touchField={touchField}
                  errors={getValidationErrors}
                />
              </Card>

            {/* SECTION: Bidding Rules */}
            <Card className="border-0 shadow-sm rounded-4">
              <div className="card-header bg-transparent border-0 pt-4 px-4">
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0 rounded-3 bg-warning bg-opacity-10 text-warning p-2 d-flex">
                    <i className="pli-coins fs-4"></i>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h5 className="mb-0 fw-bold">Bidding Rules</h5>
                    <small className="text-muted small">Financial constraints and steps</small>
                  </div>
                </div>
              </div>
              <BiddingRulesForm form={form} setFormField={setFormField} />
            </Card>
          </div>
        </div>

        {/* RIGHT COLUMN: Players & Actions */}
        <div className="col-lg-4">
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <PlayersLimitsCard form={form} setFormField={setFormField} />
          </Card>
          <Card className="border-0 shadow-sm rounded-4">
            <ActionSidebar
              mode="create"
              isLoading={isCreating}
              canSubmit={canSubmit}
              onSubmit={handleCreate}
              cancelHref={routes.list}
            />
          </Card>
        </div>
      </div>
    </>
  );
};

export default CreateAuctionCategory;
