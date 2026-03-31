'use client';

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import Select from '@/themes/nifty/components/ui-element/Select';
import Input from '@/themes/nifty/components/ui-element/Input';
import FormGroup from '@/themes/nifty/components/ui-element/FormGroup';
import AuctionPlayerCard from './components/AuctionPlayerCard';
import AuctionPlayerCardSkeleton from './components/AuctionPlayerCardSkeleton';
import { AuctionYearOption, useAuctionPlayers } from '@/hooks/auction/players/useAuctionPlayers';
import Link from 'next/link';

const INITIAL_SKELETON_COUNT = 9;
const FETCH_MORE_SKELETON_COUNT = 15;

const AuctionPlayersList: React.FC = () => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const {
        effectiveYear,
        setYear,
        categoryId,
        setCategoryId,
        categories,
        years,
        playerName,
        setPlayerName,
        teamPlayers,
        totalCount,
        isLoading,
        hasNextPage,
        isFetchingMore,
        routes,
        sentinelRef,
        initialLoadDone,
        manualLoadMore,
        handleManualLoadMore,
    } = useAuctionPlayers('list');

    const hasKnownTotalCount = typeof totalCount === 'number' && totalCount > 0;
    const renderSkeletonCards = (count: number, keyPrefix: string) => (
        <div className="row g-3">
            {Array.from({ length: count }).map((_, index) => (
                <AuctionPlayerCardSkeleton key={`${keyPrefix}-${index}`} />
            ))}
        </div>
    );

    return (
        <>
            <PageHeader
                title="Auction Players"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'Auction Players', active: true },
                ]}
            />

            <Card className="shadow-sm bg-light bg-opacity-75 rounded-4 border-0">
                <div className="card-body top-5 sticky">
                    <div className="mb-3">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 gap-md-4">
                            <div className="text-muted mb-2 mb-md-0">
                                {hasKnownTotalCount ? (
                                    <>Showing <b>{teamPlayers.length}</b> of <b>{totalCount}</b> players</>
                                ) : (
                                    <>Showing <b>{teamPlayers.length}</b>{hasNextPage ? '+' : ''} players</>
                                )}
                            </div>
                            <form className="d-flex flex-wrap align-items-center gap-2 w-100 w-md-auto" role="search" onSubmit={e => e.preventDefault()}>
                                <FormGroup className="mb-0" id="auction-year">
                                    <Select
                                        id="auction-year"
                                        className="form-select form-select"
                                        value={effectiveYear}
                                        onChange={e => {
                                            setCategoryId('');
                                            setYear(e.target.value);
                                        }}
                                        options={
                                            (years && years.length > 0)
                                                ? years.map((y: AuctionYearOption) => ({
                                                    label: y.year || y.year_code || '',
                                                    value: y.year_code || y.year || ''
                                                }))
                                                : []
                                        }
                                    />
                                </FormGroup>
                                <FormGroup className="mb-0" id="auction-category">
                                    <Select
                                        id="auction-category"
                                        className="form-select form-select"
                                        value={categoryId}
                                        onChange={e => setCategoryId(e.target.value)}
                                        options={[
                                            { label: 'All Categories', value: '' },
                                            ...categories.map((category) => ({
                                                label: category.category_name,
                                                value: String(category.id)
                                            }))
                                        ]}
                                    />
                                </FormGroup>
                                <FormGroup className="mb-0 flex-grow-1" id="auction-player-search">
                                    <Input
                                        id="auction-player-search"
                                        type="text"
                                        className="form-control form-control"
                                        placeholder="Search by player name"
                                        value={playerName}
                                        onChange={e => setPlayerName(e.target.value)}
                                        autoComplete="off"
                                    />
                                </FormGroup>
                                <Link className="btn btn-primary btn px-3" href={routes.add} style={{ whiteSpace: 'nowrap' }}>
                                    <i className="pli-plus me-1" /> Add Players
                                </Link>
                            </form>
                        </div>
                    </div>

                    <div className="position-relative">
                        {isLoading ? (
                            renderSkeletonCards(INITIAL_SKELETON_COUNT, 'initial-skeleton')
                        ) : (
                            <>
                                <div className="row g-3">
                                    {teamPlayers.length === 0 ? (
                                        <div className="col-12">
                                            <div className="alert alert-warning mb-0">
                                                No team players found for the selected filters.
                                            </div>
                                        </div>
                                    ) : (
                                        teamPlayers.map((player) => (
                                            <AuctionPlayerCard
                                                key={player.id}
                                                name={player.full_name ?? ''}
                                                empId={player.employee_id ?? ''}
                                                categoryName={player.category_name}
                                                profilePicture={player.profile_picture}
                                                basePath={basePath}
                                            />
                                        ))
                                    )}
                                </div>

                                {/* Show Load More button after first 9, then switch to infinite scroll */}
                                {!manualLoadMore && initialLoadDone && hasNextPage && (
                                    <div className="d-flex justify-content-center pt-3">
                                        <Button className="btn btn-primary px-4" onClick={handleManualLoadMore} disabled={isFetchingMore}>
                                            {isFetchingMore ? 'Loading...' : 'Load More'}
                                        </Button>
                                    </div>
                                )}

                                {/* Infinite scroll sentinel only after manual load more */}
                                {manualLoadMore && <div ref={sentinelRef} className="py-1" />}

                                {isFetchingMore && (
                                    <div className="pt-3">
                                        {renderSkeletonCards(FETCH_MORE_SKELETON_COUNT, 'fetch-more-skeleton')}
                                    </div>
                                )}

                                {!hasNextPage && teamPlayers.length > 0 && (
                                    <p className="text-center text-muted small mt-3 mb-0">
                                        All {hasKnownTotalCount ? totalCount : teamPlayers.length} players loaded
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </Card>
        </>
    );
};

export default AuctionPlayersList;
